package com.gitanjali.api.auth;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class AdminTokenServiceTest {

    AdminTokenService service = new AdminTokenService("0123456789abcdef0123456789abcdef", 12, true);

    @Test
    void issuedTokenVerifies() {
        assertThat(service.verify(service.issue("admin"))).contains("admin");
    }

    @Test
    void tamperedOrForeignTokensAreRejected() {
        String t = service.issue("admin");
        String forged = java.util.Base64.getUrlEncoder().withoutPadding()
                .encodeToString("root|9999999999".getBytes()) + t.substring(t.indexOf('.'));
        assertThat(service.verify(forged)).isEmpty();
        assertThat(service.verify(t + "x")).isEmpty();
        assertThat(service.verify("garbage")).isEmpty();
        assertThat(service.verify(null)).isEmpty();

        AdminTokenService other = new AdminTokenService("ffffffffffffffffffffffffffffffff", 12, true);
        assertThat(other.verify(t)).isEmpty();
    }

    @Test
    void expiredTokenIsRejected() {
        AdminTokenService zeroTtl = new AdminTokenService("0123456789abcdef0123456789abcdef", 0, true);
        String t = zeroTtl.issue("admin");
        try { Thread.sleep(1100); } catch (InterruptedException ignored) {}
        assertThat(zeroTtl.verify(t)).isEmpty();
    }

    @Test
    void cookieIsHttpOnlyStrictAndSecure() {
        String c = service.cookie("abc").toString();
        assertThat(c).contains("HttpOnly").contains("SameSite=Strict").contains("Secure");
    }
}
