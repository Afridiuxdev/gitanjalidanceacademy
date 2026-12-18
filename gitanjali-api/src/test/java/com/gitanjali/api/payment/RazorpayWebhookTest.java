package com.gitanjali.api.payment;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.gitanjali.api.auth.AdminTokenService;
import com.gitanjali.api.auth.SecurityConfig;
import com.gitanjali.api.fee.FeeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(RazorpayWebhookController.class)
@Import({SecurityConfig.class, AdminTokenService.class})
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:3000",
        "app.admin.token-secret=0123456789abcdef0123456789abcdef",
        "app.razorpay.webhook-secret=whsec"})
class RazorpayWebhookTest {

    private static final String LINK_PAID = """
            {"event":"payment_link.paid","payload":{"payment_link":{"entity":{"id":"plink_1"}},"payment":{"entity":{"id":"pay_9"}}}}""";

    @Autowired MockMvc mvc;
    @MockitoBean AdmissionService admissions;
    @MockitoBean FeeService fees;

    @Test
    void forgedEventsAreRejected() throws Exception {
        mvc.perform(post("/api/public/razorpay/webhook").contentType(MediaType.APPLICATION_JSON).content(LINK_PAID)
                        .header("X-Razorpay-Signature", "0".repeat(64)))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/public/razorpay/webhook").contentType(MediaType.APPLICATION_JSON).content(LINK_PAID))
                .andExpect(status().isBadRequest());
        verify(fees, never()).linkPaid(any(), any());
    }

    @Test
    void signedLinkPaidMarksFeePaid() throws Exception {
        mvc.perform(post("/api/public/razorpay/webhook").contentType(MediaType.APPLICATION_JSON).content(LINK_PAID)
                        .header("X-Razorpay-Signature", RazorpaySignatures.hmacHex(LINK_PAID, "whsec")))
                .andExpect(status().isOk());
        verify(fees).linkPaid("plink_1", "pay_9");
    }

    @Test
    void signedOrderPaidMarksAdmissionPaid() throws Exception {
        String body = """
                {"event":"order.paid","payload":{"order":{"entity":{"id":"order_7"}},"payment":{"entity":{"id":"pay_7"}}}}""";
        mvc.perform(post("/api/public/razorpay/webhook").contentType(MediaType.APPLICATION_JSON).content(body)
                        .header("X-Razorpay-Signature", RazorpaySignatures.hmacHex(body, "whsec")))
                .andExpect(status().isOk());
        verify(admissions).markOrderPaid("order_7", "pay_7");
    }
}
