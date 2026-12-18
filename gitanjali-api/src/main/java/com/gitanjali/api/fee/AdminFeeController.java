package com.gitanjali.api.fee;

import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.payment.PaymentGateway;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.Student;
import com.gitanjali.api.student.StudentRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/fees")
public class AdminFeeController {

    public record FeeView(Long id, Long studentId, String studentName, String phone, String programName,
                          InvoiceKind kind, String period, String description, int amount, InvoiceStatus status,
                          LocalDate dueOn, boolean overdue, Instant paidAt, PaidVia paidVia, String paymentRef,
                          String linkUrl, String notes) {}

    public record OtherRequest(@NotNull Long studentId,
                               @NotBlank(message = "Describe the charge.") @Size(max = 160) String description,
                               @Min(value = 1, message = "Amount must be more than zero.") int amount,
                               LocalDate dueOn) {}

    public record PaidRequest(@NotNull(message = "Choose how it was paid.") PaidVia via, @Size(max = 80) String ref,
                              LocalDate paidOn) {}

    public record StatusRequest(@NotNull InvoiceStatus status, @Size(max = 500) String notes) {}

    private final FeeInvoiceRepository invoices;
    private final FeeService service;
    private final StudentRepository students;
    private final ProgramRepository programs;
    private final PaymentGateway gateway;
    private final AppClock clock;

    public AdminFeeController(FeeInvoiceRepository invoices, FeeService service, StudentRepository students,
                              ProgramRepository programs, PaymentGateway gateway, AppClock clock) {
        this.invoices = invoices;
        this.service = service;
        this.students = students;
        this.programs = programs;
        this.gateway = gateway;
        this.clock = clock;
    }

    /** Fees falling due in a month (default: this month), or every fee when month=all. */
    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String month,
                                    @RequestParam(required = false) InvoiceStatus status,
                                    @RequestParam(required = false) Long studentId) {
        LocalDate from = LocalDate.of(2000, 1, 1);
        LocalDate to = LocalDate.of(2999, 12, 31);
        if (!"all".equals(month)) {
            YearMonth ym = month == null || month.isBlank() ? YearMonth.from(clock.today()) : YearMonth.parse(month);
            from = ym.atDay(1);
            to = ym.atEndOfMonth();
        }
        List<FeeInvoice> all = invoices.search(from, to, null, studentId);
        List<FeeView> views = views(all);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("due", sum(views, v -> v.status() == InvoiceStatus.DUE));
        summary.put("overdue", sum(views, FeeView::overdue));
        summary.put("paid", sum(views, v -> v.status() == InvoiceStatus.PAID));
        summary.put("waived", sum(views, v -> v.status() == InvoiceStatus.WAIVED));
        summary.put("count", Map.of(
                "DUE", views.stream().filter(v -> v.status() == InvoiceStatus.DUE).count(),
                "PAID", views.stream().filter(v -> v.status() == InvoiceStatus.PAID).count(),
                "WAIVED", views.stream().filter(v -> v.status() == InvoiceStatus.WAIVED).count(),
                "CANCELLED", views.stream().filter(v -> v.status() == InvoiceStatus.CANCELLED).count()));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("items", status == null ? views : views.stream().filter(v -> v.status() == status).toList());
        out.put("summary", summary);
        out.put("paymentsEnabled", gateway.enabled());
        return out;
    }

    @PostMapping("/generate")
    public Map<String, Object> generate(@RequestParam(required = false) String month) {
        YearMonth ym = month == null || month.isBlank() ? YearMonth.from(clock.today()) : YearMonth.parse(month);
        return Map.of("created", service.generateMonth(ym), "month", ym.toString());
    }

    @PostMapping("/other")
    public FeeView other(@Valid @RequestBody OtherRequest req) {
        return view(service.createOther(req.studentId(), req.description(), req.amount(), req.dueOn()));
    }

    @PostMapping("/{id}/paid")
    public FeeView paid(@PathVariable Long id, @Valid @RequestBody PaidRequest req) {
        if (req.paidOn() != null && req.paidOn().isAfter(clock.today())) {
            throw new IllegalArgumentException("Payment date cannot be in the future.");
        }
        return view(service.markPaid(id, req.via(), req.ref(), req.paidOn()));
    }

    @PostMapping("/{id}/status")
    public FeeView status(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        if (req.status() == InvoiceStatus.PAID) throw new IllegalArgumentException("Use 'Mark paid' to record a payment.");
        return view(service.setStatus(id, req.status(), req.notes()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** Razorpay payment link for a due fee, plus a ready WhatsApp message. */
    @PostMapping("/{id}/link")
    public Map<String, Object> link(@PathVariable Long id) {
        FeeService.LinkResult link = service.paymentLink(id);
        FeeView v = view(invoices.findById(id).orElseThrow());
        String text = "Namaste " + v.studentName() + ", your " + v.description() + " of Rs " + v.amount()
                + " is due on " + v.dueOn() + ". Pay securely here: " + link.url() + " - Gitanjali Dance Academy";
        return Map.of("url", link.url(), "reused", link.reused(), "fee", v, "whatsappText", text);
    }

    /** Ask Razorpay whether the link has been paid (useful when webhooks are not set up). */
    @PostMapping("/{id}/refresh")
    public FeeView refresh(@PathVariable Long id) {
        return view(service.refreshLink(id));
    }

    FeeView view(FeeInvoice i) {
        return views(List.of(i)).get(0);
    }

    private List<FeeView> views(List<FeeInvoice> list) {
        Set<Long> ids = list.stream().map(FeeInvoice::getStudentId).collect(Collectors.toSet());
        Map<Long, Student> studs = students.findAllById(ids).stream().collect(Collectors.toMap(Student::getId, Function.identity()));
        Map<String, String> names = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Program::getName));
        LocalDate today = clock.today();
        return list.stream().map(i -> {
            Student s = studs.get(i.getStudentId());
            return new FeeView(i.getId(), i.getStudentId(), s == null ? "(deleted)" : s.getName(),
                    s == null ? null : s.getPhone(), s == null ? null : names.get(s.getProgramId()),
                    i.getKind(), i.getPeriod(), i.getDescription(), i.getAmount(), i.getStatus(), i.getDueOn(),
                    i.getStatus() == InvoiceStatus.DUE && i.getDueOn().isBefore(today),
                    i.getPaidAt(), i.getPaidVia(), i.getPaymentRef(), i.getLinkUrl(), i.getNotes());
        }).toList();
    }

    private static long sum(List<FeeView> views, java.util.function.Predicate<FeeView> keep) {
        return views.stream().filter(keep).mapToLong(FeeView::amount).sum();
    }
}
