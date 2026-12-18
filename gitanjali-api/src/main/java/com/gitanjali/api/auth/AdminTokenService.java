package com.gitanjali.api.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.Optional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

/**
 * Signed admin session token, carried in an httpOnly cookie.
 * Format: base64url("username|expiresEpochSeconds") + "." + base64url(HMAC-SHA256).
 */
@Service
public class AdminTokenService {

    public static final String COOKIE = "gda_admin";
    private static final Logger log = LoggerFactory.getLogger(AdminTokenService.class);
    private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64D = Base64.getUrlDecoder();

    private final byte[] secret;
    private final Duration ttl;
    private final boolean secureCookie;
    private final Clock clock;

    public AdminTokenService(@Value("${app.admin.token-secret:}") String secret,
                             @Value("${app.admin.session-hours:12}") long sessionHours,
                             @Value("${app.admin.cookie-secure:false}") boolean secureCookie) {
        if (secret == null || secret.length() < 32) {
            byte[] random = new byte[32];
            new SecureRandom().nextBytes(random);
            this.secret = random;
            log.warn("ADMIN_TOKEN_SECRET is not set (or shorter than 32 chars). Using a random secret: "
                    + "admin sessions will end whenever the API restarts. Set it in .env for production.");
        } else {
            this.secret = secret.getBytes(StandardCharsets.UTF_8);
        }
        this.ttl = Duration.ofHours(sessionHours);
        this.secureCookie = secureCookie;
        this.clock = Clock.systemUTC();
    }

    public String issue(String username) {
        long exp = clock.instant().plus(ttl).getEpochSecond();
        String payload = B64.encodeToString((username + "|" + exp).getBytes(StandardCharsets.UTF_8));
        return payload + "." + B64.encodeToString(sign(payload));
    }

    /** Returns the username if the token is authentic and unexpired. */
    public Optional<String> verify(String token) {
        if (token == null) return Optional.empty();
        int dot = token.indexOf('.');
        if (dot <= 0) return Optional.empty();
        String payload = token.substring(0, dot);
        try {
            byte[] given = B64D.decode(token.substring(dot + 1));
            if (!MessageDigest.isEqual(given, sign(payload))) return Optional.empty();
            String[] parts = new String(B64D.decode(payload), StandardCharsets.UTF_8).split("\\|");
            if (parts.length != 2 || Long.parseLong(parts[1]) < clock.instant().getEpochSecond()) return Optional.empty();
            return Optional.of(parts[0]);
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    public ResponseCookie cookie(String token) {
        return base(token).maxAge(ttl).build();
    }

    public ResponseCookie clearCookie() {
        return base("").maxAge(0).build();
    }

    private ResponseCookie.ResponseCookieBuilder base(String value) {
        // SameSite=Strict: the admin site and API share a site (localhost, or www./api. of one domain).
        return ResponseCookie.from(COOKIE, value).httpOnly(true).secure(secureCookie).sameSite("Strict").path("/");
    }

    private byte[] sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
