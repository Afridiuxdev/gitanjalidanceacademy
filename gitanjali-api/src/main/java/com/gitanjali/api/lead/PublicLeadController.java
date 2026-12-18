package com.gitanjali.api.lead;

import com.gitanjali.api.common.RateLimiter;
import com.gitanjali.api.common.TooManyRequestsException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Website enquiry form endpoint. Public, so it is rate-limited and has a bot honeypot. */
@RestController
@RequestMapping("/api/public/leads")
public class PublicLeadController {

    private final LeadService service;
    private final RateLimiter limiter;

    public PublicLeadController(LeadService service,
                                @Value("${app.leads.rate-limit:8}") int limit,
                                @Value("${app.leads.rate-window-minutes:10}") long windowMinutes) {
        this.service = service;
        this.limiter = new RateLimiter(limit, Duration.ofMinutes(windowMinutes), Clock.systemUTC());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreateLeadRequest req, HttpServletRequest http) {
        // Bots fill every field, including the hidden one. Pretend success and drop it.
        if (req.website() != null && !req.website().isBlank()) {
            return ResponseEntity.accepted().body(Map.of("status", "received"));
        }
        if (!limiter.tryAcquire(http.getRemoteAddr())) {
            throw new TooManyRequestsException("Too many requests. Please try again in a few minutes, or message us on WhatsApp.");
        }
        LeadService.Result result = service.submit(req);
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK)
                .body(Map.of("status", "received", "id", result.lead().getId()));
    }
}
