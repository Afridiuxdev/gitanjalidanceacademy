package com.gitanjali.api.fee;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.common.ConflictException;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.lead.Lead;
import com.gitanjali.api.payment.Payment;
import com.gitanjali.api.payment.PaymentGateway;
import com.gitanjali.api.payment.PaymentPurpose;
import com.gitanjali.api.payment.PaymentRepository;
import com.gitanjali.api.payment.PaymentStatus;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.Student;
import com.gitanjali.api.student.StudentRepository;
import com.gitanjali.api.student.StudentStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeeService {

    private static final DateTimeFormatter MONTH = DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH);

    private final FeeInvoiceRepository invoices;
    private final StudentRepository students;
    private final ProgramRepository programs;
    private final PaymentRepository payments;
    private final PaymentGateway gateway;
    private final AppClock clock;
    private final ObjectMapper json;
    private final int dueDay;

    public FeeService(FeeInvoiceRepository invoices, StudentRepository students, ProgramRepository programs,
                      PaymentRepository payments, PaymentGateway gateway, AppClock clock, ObjectMapper json,
                      @Value("${app.fees.due-day:10}") int dueDay) {
        this.invoices = invoices;
        this.students = students;
        this.programs = programs;
        this.payments = payments;
        this.gateway = gateway;
        this.clock = clock;
        this.json = json;
        this.dueDay = Math.min(Math.max(dueDay, 1), 28);
    }

    public record LinkResult(String url, boolean reused) {}

    /** Creates this month's fee for every active student who does not have one yet. Safe to run twice. */
    @Transactional
    public int generateMonth(YearMonth month) {
        Map<String, Program> progs = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Function.identity()));
        String period = month.toString();
        int created = 0;
        for (Student s : students.findAll()) {
            if (s.getStatus() != StudentStatus.ACTIVE) continue;
            if (s.getJoinedOn() != null && YearMonth.from(s.getJoinedOn()).isAfter(month)) continue;
            if (invoices.existsByStudentIdAndKindAndPeriod(s.getId(), InvoiceKind.MONTHLY, period)) continue;
            Program p = progs.get(s.getProgramId());
            int fee = s.getMonthlyFee() != null ? s.getMonthlyFee() : (p == null ? 0 : p.feeFor(s.getMode()));
            if (fee <= 0) continue;
            FeeInvoice i = new FeeInvoice();
            i.setStudentId(s.getId());
            i.setKind(InvoiceKind.MONTHLY);
            i.setPeriod(period);
            i.setDescription((p == null ? "Class" : p.getName()) + " fee, " + month.format(MONTH));
            i.setAmount(fee);
            i.setDueOn(month.atDay(dueDay));
            invoices.save(i);
            created++;
        }
        return created;
    }

    @Transactional
    public FeeInvoice createOther(Long studentId, String description, int amount, LocalDate dueOn) {
        students.findById(studentId).orElseThrow(() -> new NotFoundException("Student"));
        if (amount <= 0) throw new IllegalArgumentException("Amount must be more than zero.");
        FeeInvoice i = new FeeInvoice();
        i.setStudentId(studentId);
        i.setKind(InvoiceKind.OTHER);
        i.setDescription(description.trim());
        i.setAmount(amount);
        i.setDueOn(dueOn == null ? clock.today() : dueOn);
        return invoices.save(i);
    }

    @Transactional
    public FeeInvoice markPaid(Long id, PaidVia via, String ref, LocalDate paidOn) {
        FeeInvoice i = find(id);
        if (i.getStatus() == InvoiceStatus.PAID) return i;
        i.setStatus(InvoiceStatus.PAID);
        i.setPaidVia(via);
        i.setPaymentRef(ref == null || ref.isBlank() ? null : ref.trim());
        i.setPaidAt(paidOn == null ? Instant.now() : paidOn.atStartOfDay(clock.zone()).plusHours(12).toInstant());
        return invoices.save(i);
    }

    @Transactional
    public FeeInvoice setStatus(Long id, InvoiceStatus status, String notes) {
        FeeInvoice i = find(id);
        if (i.getStatus() == InvoiceStatus.PAID && i.getPaidVia() == PaidVia.RAZORPAY && status != InvoiceStatus.PAID) {
            throw new ConflictException("This fee was paid online through Razorpay. Refund it in Razorpay first.");
        }
        i.setStatus(status);
        if (status != InvoiceStatus.PAID) {
            i.setPaidAt(null);
            i.setPaidVia(null);
            i.setPaymentRef(null);
        }
        if (notes != null) i.setNotes(notes.isBlank() ? null : notes.trim());
        return invoices.save(i);
    }

    @Transactional
    public void delete(Long id) {
        FeeInvoice i = find(id);
        if (i.getStatus() == InvoiceStatus.PAID) throw new ConflictException("Paid fees cannot be deleted. Mark it as cancelled instead.");
        invoices.delete(i);
    }

    /** Creates (or reuses) a Razorpay payment link for a due fee. */
    @Transactional
    public LinkResult paymentLink(Long id) {
        FeeInvoice i = find(id);
        if (i.getStatus() != InvoiceStatus.DUE) throw new ConflictException("Only due fees can be paid by link.");
        if (i.getLinkUrl() != null) return new LinkResult(i.getLinkUrl(), true);
        Student s = students.findById(i.getStudentId()).orElseThrow(() -> new NotFoundException("Student"));
        PaymentGateway.PaymentLink link = gateway.createPaymentLink(i.getAmount(), "Gitanjali Dance Academy: " + i.getDescription(),
                s.getName(), s.getPhone(), "INV" + i.getId() + "-" + Instant.now().getEpochSecond(),
                Map.of("invoiceId", String.valueOf(i.getId()), "studentId", String.valueOf(s.getId())));
        Payment p = new Payment();
        p.setPurpose(PaymentPurpose.INVOICE);
        p.setInvoiceId(i.getId());
        p.setAmount(i.getAmount());
        p.setRazorpayLinkId(link.id());
        payments.save(p);
        i.setLinkId(link.id());
        i.setLinkUrl(link.shortUrl());
        invoices.save(i);
        return new LinkResult(link.shortUrl(), false);
    }

    /** Asks Razorpay whether the fee's link was paid (for when webhooks cannot reach the API, e.g. on localhost). */
    @Transactional
    public FeeInvoice refreshLink(Long id) {
        FeeInvoice i = find(id);
        if (i.getLinkId() == null || i.getStatus() != InvoiceStatus.DUE) return i;
        JsonNode link = gateway.fetchPaymentLink(i.getLinkId());
        String status = link.path("status").asText("");
        if ("paid".equals(status)) {
            String paymentId = "";
            for (JsonNode pay : link.path("payments")) {
                if ("captured".equals(pay.path("status").asText())) paymentId = pay.path("payment_id").asText("");
            }
            linkPaid(i.getLinkId(), paymentId);
            return find(id);
        }
        if ("expired".equals(status) || "cancelled".equals(status)) linkClosed(i.getLinkId(), status);
        return find(id);
    }

    /** A payment link was paid (webhook or refresh). Idempotent. */
    @Transactional
    public void linkPaid(String linkId, String paymentId) {
        payments.findByRazorpayLinkId(linkId).ifPresent(p -> {
            if (p.getStatus() != PaymentStatus.PAID) {
                p.setStatus(PaymentStatus.PAID);
                p.setPaidAt(Instant.now());
                if (paymentId != null && !paymentId.isBlank()) p.setRazorpayPaymentId(paymentId);
                payments.save(p);
            }
        });
        invoices.findByLinkId(linkId).ifPresent(i -> {
            if (i.getStatus() == InvoiceStatus.PAID) return;
            i.setStatus(InvoiceStatus.PAID);
            i.setPaidVia(PaidVia.RAZORPAY);
            i.setPaymentRef(paymentId == null || paymentId.isBlank() ? linkId : paymentId);
            i.setPaidAt(Instant.now());
            invoices.save(i);
        });
    }

    /** A link expired or was cancelled: forget it so a new one can be sent. */
    @Transactional
    public void linkClosed(String linkId, String status) {
        payments.findByRazorpayLinkId(linkId).ifPresent(p -> {
            if (p.getStatus() == PaymentStatus.CREATED) {
                p.setStatus("expired".equals(status) ? PaymentStatus.EXPIRED : PaymentStatus.CANCELLED);
                payments.save(p);
            }
        });
        invoices.findByLinkId(linkId).ifPresent(i -> {
            if (i.getStatus() == InvoiceStatus.DUE) {
                i.setLinkId(null);
                i.setLinkUrl(null);
                invoices.save(i);
            }
        });
    }

    /**
     * When a lead who paid online is enrolled, records that payment as paid invoices
     * (admission fee + first month) on the new student.
     */
    @Transactional
    public void recordAdmissionPayment(Lead lead, Student student) {
        payments.findFirstByLeadIdAndPurposeAndStatusOrderByPaidAtDesc(lead.getId(), PaymentPurpose.ADMISSION, PaymentStatus.PAID)
                .ifPresent(p -> {
                    int admission = 0;
                    int firstMonth = p.getAmount();
                    try {
                        JsonNode b = json.readTree(p.getBreakdown() == null ? "{}" : p.getBreakdown());
                        admission = b.path("admissionFee").asInt(0);
                        firstMonth = b.path("firstMonth").asInt(p.getAmount() - admission);
                    } catch (Exception ignored) {
                        // Fall back to recording the whole amount as the first month.
                    }
                    Instant paidAt = p.getPaidAt() == null ? Instant.now() : p.getPaidAt();
                    YearMonth month = YearMonth.from(paidAt.atZone(clock.zone()));
                    String programName = programs.findById(student.getProgramId()).map(Program::getName).orElse("Class");
                    if (admission > 0) {
                        save(student.getId(), InvoiceKind.ADMISSION, null, "Admission fee", admission, paidAt, p.getRazorpayPaymentId());
                    }
                    if (firstMonth > 0 && !invoices.existsByStudentIdAndKindAndPeriod(student.getId(), InvoiceKind.MONTHLY, month.toString())) {
                        save(student.getId(), InvoiceKind.MONTHLY, month.toString(), programName + " fee, " + month.format(MONTH),
                                firstMonth, paidAt, p.getRazorpayPaymentId());
                    }
                });
    }

    private void save(Long studentId, InvoiceKind kind, String period, String desc, int amount, Instant paidAt, String ref) {
        FeeInvoice i = new FeeInvoice();
        i.setStudentId(studentId);
        i.setKind(kind);
        i.setPeriod(period);
        i.setDescription(desc);
        i.setAmount(amount);
        i.setDueOn(LocalDate.ofInstant(paidAt, clock.zone()));
        i.setStatus(InvoiceStatus.PAID);
        i.setPaidVia(PaidVia.RAZORPAY);
        i.setPaymentRef(ref);
        i.setPaidAt(paidAt);
        invoices.save(i);
    }

    private FeeInvoice find(Long id) {
        return invoices.findById(id).orElseThrow(() -> new NotFoundException("Fee"));
    }
}
