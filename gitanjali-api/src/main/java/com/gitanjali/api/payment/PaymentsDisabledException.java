package com.gitanjali.api.payment;

public class PaymentsDisabledException extends RuntimeException {
    public PaymentsDisabledException() {
        super("Online payment is not set up yet. Add the Razorpay keys to the API settings.");
    }
}
