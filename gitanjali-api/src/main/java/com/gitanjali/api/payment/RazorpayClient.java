package com.gitanjali.api.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Minimal Razorpay REST client (Orders and Payment Links), using the JDK HTTP client. */
@Component
public class RazorpayClient implements PaymentGateway {

    private static final Logger log = LoggerFactory.getLogger(RazorpayClient.class);

    private final String keyId;
    private final String keySecret;
    private final String baseUrl;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public RazorpayClient(@Value("${app.razorpay.key-id:}") String keyId,
                          @Value("${app.razorpay.key-secret:}") String keySecret,
                          @Value("${app.razorpay.base-url:https://api.razorpay.com/v1}") String baseUrl,
                          ObjectMapper json) {
        this.keyId = keyId == null ? "" : keyId.trim();
        this.keySecret = keySecret == null ? "" : keySecret.trim();
        this.baseUrl = baseUrl;
        this.json = json;
        if (!enabled()) log.warn("Razorpay keys are not set: online payments are switched off.");
        else if (this.keyId.startsWith("rzp_test_")) log.info("Razorpay is in TEST mode.");
    }

    @Override
    public boolean enabled() {
        return !keyId.isEmpty() && !keySecret.isEmpty();
    }

    @Override
    public String keyId() {
        return keyId;
    }

    @Override
    public boolean verifyCheckout(String orderId, String paymentId, String signature) {
        return enabled() && RazorpaySignatures.verifyPayment(orderId, paymentId, signature, keySecret);
    }

    @Override
    public String createOrder(int amountRupees, String receipt, Map<String, String> notes) {
        ObjectNode body = json.createObjectNode();
        body.put("amount", amountRupees * 100L);
        body.put("currency", "INR");
        body.put("receipt", receipt);
        body.set("notes", json.valueToTree(notes));
        return call("POST", "/orders", body).path("id").asText();
    }

    @Override
    public PaymentLink createPaymentLink(int amountRupees, String description, String customerName, String phone10,
                                         String referenceId, Map<String, String> notes) {
        ObjectNode body = json.createObjectNode();
        body.put("amount", amountRupees * 100L);
        body.put("currency", "INR");
        body.put("description", description.length() > 2048 ? description.substring(0, 2048) : description);
        body.put("reference_id", referenceId);
        ObjectNode customer = body.putObject("customer");
        customer.put("name", customerName);
        customer.put("contact", "+91" + phone10);
        // We share links on WhatsApp ourselves; Razorpay's SMS stays off to avoid duplicate messages.
        ObjectNode notify = body.putObject("notify");
        notify.put("sms", false);
        notify.put("email", false);
        body.put("reminder_enable", false);
        body.set("notes", json.valueToTree(notes));
        JsonNode r = call("POST", "/payment_links", body);
        return new PaymentLink(r.path("id").asText(), r.path("short_url").asText());
    }

    @Override
    public JsonNode fetchPaymentLink(String linkId) {
        return call("GET", "/payment_links/" + linkId, null);
    }

    private JsonNode call(String method, String path, JsonNode body) {
        if (!enabled()) throw new PaymentsDisabledException();
        String auth = Base64.getEncoder().encodeToString((keyId + ":" + keySecret).getBytes(StandardCharsets.UTF_8));
        HttpRequest.Builder req = HttpRequest.newBuilder(URI.create(baseUrl + path))
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", "Basic " + auth)
                .header("Content-Type", "application/json");
        req = body == null ? req.GET() : req.method(method, HttpRequest.BodyPublishers.ofString(body.toString()));
        try {
            HttpResponse<String> res = http.send(req.build(), HttpResponse.BodyHandlers.ofString());
            JsonNode node = json.readTree(res.body().isBlank() ? "{}" : res.body());
            if (res.statusCode() >= 300) {
                String desc = node.path("error").path("description").asText("HTTP " + res.statusCode());
                log.warn("Razorpay {} {} failed: {}", method, path, desc);
                throw new PaymentGatewayException("Razorpay: " + desc);
            }
            return node;
        } catch (PaymentGatewayException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new PaymentGatewayException("Razorpay request interrupted.");
        } catch (Exception e) {
            log.warn("Razorpay {} {} failed", method, path, e);
            throw new PaymentGatewayException("Could not reach Razorpay. Try again in a minute.");
        }
    }
}
