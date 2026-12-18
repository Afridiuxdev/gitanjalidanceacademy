package com.gitanjali.api.payment;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByRazorpayOrderId(String orderId);

    Optional<Payment> findByRazorpayLinkId(String linkId);

    Optional<Payment> findFirstByLeadIdAndPurposeAndStatusOrderByPaidAtDesc(Long leadId, PaymentPurpose purpose, PaymentStatus status);
}
