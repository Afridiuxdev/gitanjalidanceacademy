package com.gitanjali.api.payment;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.cms.SettingsService;
import com.gitanjali.api.lead.CreateLeadRequest;
import com.gitanjali.api.lead.Lead;
import com.gitanjali.api.lead.LeadRepository;
import com.gitanjali.api.lead.LeadService;
import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Online admission: admission fee + first month, paid through Razorpay Checkout on the website. */
@Service
public class AdmissionService {

    public record Order(String orderId, long amountPaise, int amount, int admissionFee, int firstMonth,
                        String keyId, Long leadId, String programName, String name, String phone) {}

    private final LeadService leadService;
    private final LeadRepository leads;
    private final ProgramRepository programs;
    private final PaymentRepository payments;
    private final PaymentGateway gateway;
    private final SettingsService settings;
    private final ObjectMapper json;

    public AdmissionService(LeadService leadService, LeadRepository leads, ProgramRepository programs,
                            PaymentRepository payments, PaymentGateway gateway, SettingsService settings,
                            ObjectMapper json) {
        this.leadService = leadService;
        this.leads = leads;
        this.programs = programs;
        this.payments = payments;
        this.gateway = gateway;
        this.settings = settings;
        this.json = json;
    }

    /**
     * Saves the enquiry first (so it is never lost, even if payment is abandoned), then opens a Razorpay order.
     * Not one transaction on purpose: the lead must survive a Razorpay failure.
     */
    public Order createOrder(CreateLeadRequest req) {
        if (!gateway.enabled()) throw new PaymentsDisabledException();
        if (req.programId() == null || req.programId().isBlank()) {
            throw new IllegalArgumentException("Choose a class to enrol in.");
        }
        Program program = programs.findById(req.programId().trim())
                .filter(Program::isActive)
                .orElseThrow(() -> new IllegalArgumentException("That class is not open for admission."));
        int admissionFee = settings.admissionFee();
        ClassMode mode = ClassMode.parse(req.mode());
        if (mode == null) throw new IllegalArgumentException("Choose home or online classes.");
        int firstMonth = program.feeFor(mode);
        int amount = admissionFee + firstMonth;
        if (amount <= 0) throw new IllegalArgumentException("Fees for this class are not set yet. Message us on WhatsApp.");

        CreateLeadRequest admission = new CreateLeadRequest(req.name(), req.phone(), req.ageGroup(), req.programId(),
                req.batch(), "admission", req.style(), req.source(), req.page(), req.utmSource(), req.utmMedium(),
                req.utmCampaign(), null, mode.name());
        Lead lead = leadService.submit(admission).lead();

        Map<String, Object> breakdown = new LinkedHashMap<>();
        breakdown.put("admissionFee", admissionFee);
        breakdown.put("firstMonth", firstMonth);
        breakdown.put("programId", program.getId());
        breakdown.put("mode", mode.name());

        Payment p = new Payment();
        p.setPurpose(PaymentPurpose.ADMISSION);
        p.setLeadId(lead.getId());
        p.setAmount(amount);
        p.setBreakdown(json.valueToTree(breakdown).toString());
        p = payments.save(p);

        String orderId = gateway.createOrder(amount, "ADM-" + p.getId(),
                Map.of("leadId", String.valueOf(lead.getId()), "programId", program.getId()));
        p.setRazorpayOrderId(orderId);
        payments.save(p);

        return new Order(orderId, amount * 100L, amount, admissionFee, firstMonth, gateway.keyId(), lead.getId(),
                program.getName(), lead.getName(), lead.getPhone());
    }

    /** Checkout handler on the website calls this with what Razorpay returned. */
    public Payment verify(String orderId, String paymentId, String signature) {
        if (!gateway.verifyCheckout(orderId, paymentId, signature)) {
            throw new IllegalArgumentException("We could not confirm this payment. If money was taken, message us on WhatsApp with your payment ID.");
        }
        return markOrderPaid(orderId, paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Unknown order."));
    }

    /** Marks an admission order as paid (from Checkout verify or the order.paid webhook). Idempotent. */
    @Transactional
    public Optional<Payment> markOrderPaid(String orderId, String paymentId) {
        return payments.findByRazorpayOrderId(orderId).map(p -> {
            if (p.getStatus() == PaymentStatus.PAID) return p;
            Instant now = Instant.now();
            p.setStatus(PaymentStatus.PAID);
            p.setPaidAt(now);
            if (paymentId != null && !paymentId.isBlank()) p.setRazorpayPaymentId(paymentId);
            payments.save(p);
            if (p.getLeadId() != null) {
                leads.findById(p.getLeadId()).ifPresent(l -> {
                    l.setPaidAmount(p.getAmount());
                    l.setPaidAt(now);
                    leads.save(l);
                });
            }
            return p;
        });
    }
}
