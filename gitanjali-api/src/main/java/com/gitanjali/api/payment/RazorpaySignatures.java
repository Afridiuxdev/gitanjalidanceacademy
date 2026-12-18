package com.gitanjali.api.payment;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Razorpay signature checks. Both are HMAC-SHA256, hex encoded, compared in constant time. */
public final class RazorpaySignatures {

    private RazorpaySignatures() {}

    /** Checkout success: signature = HMAC(order_id + "|" + payment_id, key_secret). */
    public static boolean verifyPayment(String orderId, String paymentId, String signature, String keySecret) {
        if (orderId == null || paymentId == null || signature == null) return false;
        return matches(hmacHex(orderId + "|" + paymentId, keySecret), signature);
    }

    /** Webhook: X-Razorpay-Signature = HMAC(raw request body, webhook_secret). */
    public static boolean verifyWebhook(String rawBody, String signature, String webhookSecret) {
        if (rawBody == null || signature == null) return false;
        return matches(hmacHex(rawBody, webhookSecret), signature);
    }

    static String hmacHex(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static boolean matches(String expected, String given) {
        return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8),
                given.trim().toLowerCase().getBytes(StandardCharsets.UTF_8));
    }
}
