package com.gitanjali.api.auth;

import com.gitanjali.api.common.RateLimiter;
import com.gitanjali.api.common.TooManyRequestsException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/auth")
public class AuthController {

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}

    public record PasswordChange(@NotBlank String current,
                                 @NotBlank @Size(min = 8, message = "Use at least 8 characters.") String next) {}

    private final AdminUserRepository admins;
    private final PasswordEncoder encoder;
    private final AdminTokenService tokens;
    private final RateLimiter loginLimiter = new RateLimiter(5, Duration.ofMinutes(15), Clock.systemUTC());

    public AuthController(AdminUserRepository admins, PasswordEncoder encoder, AdminTokenService tokens) {
        this.admins = admins;
        this.encoder = encoder;
        this.tokens = tokens;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        if (!loginLimiter.tryAcquire(http.getRemoteAddr())) {
            throw new TooManyRequestsException("Too many sign-in attempts. Try again in 15 minutes.");
        }
        var user = admins.findByUsername(req.username().trim())
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()));
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Wrong username or password."));
        }
        AdminUser u = user.get();
        u.setLastLoginAt(Instant.now());
        admins.save(u);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, tokens.cookie(tokens.issue(u.getUsername())).toString())
                .body(Map.of("username", u.getUsername()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, tokens.clearCookie().toString()).build();
    }

    @GetMapping("/me")
    public Map<String, Object> me(Principal principal) {
        return Map.of("username", principal.getName());
    }

    @PostMapping("/password")
    public ResponseEntity<Map<String, Object>> changePassword(@Valid @RequestBody PasswordChange req, Principal principal) {
        AdminUser u = admins.findByUsername(principal.getName()).orElseThrow();
        if (!encoder.matches(req.current(), u.getPasswordHash())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Current password is wrong."));
        }
        u.setPasswordHash(encoder.encode(req.next()));
        admins.save(u);
        return ResponseEntity.ok(Map.of("status", "changed"));
    }
}
