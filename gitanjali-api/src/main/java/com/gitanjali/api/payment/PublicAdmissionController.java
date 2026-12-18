package com.gitanjali.api.payment;

import com.gitanjali.api.common.RateLimiter;
import com.gitanjali.api.common.TooManyRequestsException;
import com.gitanjali.api.lead.CreateLeadRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Clock;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/admissions")
public class PublicAdmissionController {

    public record VerifyRequest(@NotBlank @Size(max = 40) String orderId,
                                @NotBlank @Size(max = 40) String paymentId,
                                @NotBlank @Size(max = 128) String signature) {}

    private final AdmissionService admissions;
    private final RateLimiter limiter;

    public PublicAdmissionController(AdmissionService admissions,
                                     @Value("${app.leads.rate-limit:8}") int limit,
                                     @Value("${app.leads.rate-window-minutes:10}") long windowMinutes) {
        this.admissions = admissions;
        this.limiter = new RateLimiter(limit, Duration.ofMinutes(windowMinutes), Clock.systemUTC());
    }

    @PostMapping("/order")
    public Map<String, Object> order(@Valid @RequestBody CreateLeadRequest req, HttpServletRequest http) {
        if (req.website() != null && !req.website().isBlank()) {
            throw new IllegalArgumentException("Could not start the payment.");
        }
        if (!limiter.tryAcquire(http.getRemoteAddr())) {
            throw new TooManyRequestsException("Too many requests. Please try again in a few minutes, or message us on WhatsApp.");
        }
        AdmissionService.Order o = admissions.createOrder(req);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("orderId", o.orderId());
        out.put("amountPaise", o.amountPaise());
        out.put("amount", o.amount());
        out.put("admissionFee", o.admissionFee());
        out.put("firstMonth", o.firstMonth());
        out.put("currency", "INR");
        out.put("keyId", o.keyId());
        out.put("leadId", o.leadId());
        out.put("description", "Admission: " + o.programName());
        out.put("prefill", Map.of("name", o.name(), "contact", "+91" + o.phone()));
        return out;
    }

    @PostMapping("/verify")
    public Map<String, Object> verify(@Valid @RequestBody VerifyRequest req) {
        Payment p = admissions.verify(req.orderId(), req.paymentId(), req.signature());
        return Map.of("status", "paid", "amount", p.getAmount(), "paymentId", req.paymentId());
    }
}
