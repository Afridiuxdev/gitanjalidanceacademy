package com.gitanjali.api.payment;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.Map;

/** What the app needs from Razorpay. Implemented by {@link RazorpayClient}; mocked in tests. */
public interface PaymentGateway {

    /** True when key id and secret are configured. */
    boolean enabled();

    /** Public key id, sent to the browser for Checkout. */
    String keyId();

    /** Creates an order for Checkout. Returns the Razorpay order id. */
    String createOrder(int amountRupees, String receipt, Map<String, String> notes);

    /** Creates a payment link. */
    PaymentLink createPaymentLink(int amountRupees, String description, String customerName, String phone10,
                                  String referenceId, Map<String, String> notes);

    /** Checks the signature Checkout returns after a successful payment. */
    boolean verifyCheckout(String orderId, String paymentId, String signature);

    /** Current state of a payment link (status, payments ...), as Razorpay returns it. */
    JsonNode fetchPaymentLink(String linkId);

    record PaymentLink(String id, String shortUrl) {}
}
