package com.gitanjali.api.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.fee.FeeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Razorpay calls this when a payment completes, even if the visitor closed the browser first.
 * Every event is checked against RAZORPAY_WEBHOOK_SECRET; handling is idempotent because Razorpay retries.
 */
@RestController
@RequestMapping("/api/public/razorpay/webhook")
public class RazorpayWebhookController {

    private static final Logger log = LoggerFactory.getLogger(RazorpayWebhookController.class);

    private final String secret;
    private final AdmissionService admissions;
    private final FeeService fees;
    private final ObjectMapper json;

    public RazorpayWebhookController(@Value("${app.razorpay.webhook-secret:}") String secret,
                                     AdmissionService admissions, FeeService fees, ObjectMapper json) {
        this.secret = secret == null ? "" : secret.trim();
        this.admissions = admissions;
        this.fees = fees;
        this.json = json;
    }

    @PostMapping
    public ResponseEntity<Void> receive(@RequestBody String body,
                                        @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        if (secret.isEmpty()) return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        if (!RazorpaySignatures.verifyWebhook(body, signature, secret)) {
            log.warn("Rejected Razorpay webhook with a bad signature");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
        JsonNode event;
        try {
            event = json.readTree(body);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
        String type = event.path("event").asText("");
        JsonNode payload = event.path("payload");
        String paymentId = payload.path("payment").path("entity").path("id").asText("");
        String linkId = payload.path("payment_link").path("entity").path("id").asText("");
        switch (type) {
            case "order.paid" -> admissions.markOrderPaid(payload.path("order").path("entity").path("id").asText(""), paymentId);
            case "payment_link.paid" -> fees.linkPaid(linkId, paymentId);
            case "payment_link.expired" -> fees.linkClosed(linkId, "expired");
            case "payment_link.cancelled" -> fees.linkClosed(linkId, "cancelled");
            default -> log.debug("Ignored Razorpay event {}", type);
        }
        return ResponseEntity.ok().build();
    }
}
