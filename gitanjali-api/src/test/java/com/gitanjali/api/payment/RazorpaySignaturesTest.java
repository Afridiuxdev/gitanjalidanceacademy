package com.gitanjali.api.payment;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class RazorpaySignaturesTest {

    // Reference values computed independently (Python hmac/hashlib).
    private static final String PAYMENT_SIG = "75d666c9398eeaff6b04f43c516adc83165e823d1c046a29ecf049bc2e8335f8";
    private static final String WEBHOOK_SIG = "cf185477d04915865809a86cbc48be35960f668a1d347636d1d4246cf43b046e";

    @Test
    void checkoutSignatureMatchesRazorpayFormula() {
        assertThat(RazorpaySignatures.verifyPayment("order_ABC", "pay_XYZ", PAYMENT_SIG, "secret_key")).isTrue();
        assertThat(RazorpaySignatures.verifyPayment("order_ABC", "pay_XYZ", PAYMENT_SIG.toUpperCase(), "secret_key")).isTrue();
    }

    @Test
    void checkoutSignatureRejectsTampering() {
        assertThat(RazorpaySignatures.verifyPayment("order_ABC", "pay_OTHER", PAYMENT_SIG, "secret_key")).isFalse();
        assertThat(RazorpaySignatures.verifyPayment("order_ABC", "pay_XYZ", PAYMENT_SIG, "wrong")).isFalse();
        assertThat(RazorpaySignatures.verifyPayment("order_ABC", "pay_XYZ", null, "secret_key")).isFalse();
        assertThat(RazorpaySignatures.verifyPayment("order_ABC", "pay_XYZ", "abc", "secret_key")).isFalse();
    }

    @Test
    void webhookSignatureIsOverRawBody() {
        assertThat(RazorpaySignatures.verifyWebhook("{\"event\":\"ping\"}", WEBHOOK_SIG, "whsec")).isTrue();
        assertThat(RazorpaySignatures.verifyWebhook("{\"event\": \"ping\"}", WEBHOOK_SIG, "whsec")).isFalse();
        assertThat(RazorpaySignatures.verifyWebhook("{\"event\":\"ping\"}", null, "whsec")).isFalse();
    }
}
