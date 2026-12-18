package com.gitanjali.api.click;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.common.RateLimiter;
import com.gitanjali.api.common.Style;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import java.time.Duration;
import java.util.Locale;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Counts taps on WhatsApp / phone links, so the admin can see how many enquiries start there.
 * Accepts text/plain so the browser can use navigator.sendBeacon (no CORS preflight, survives
 * the page navigating away to WhatsApp). Always answers 204: tracking must never break the site.
 */
@RestController
@RequestMapping("/api/public/clicks")
public class PublicClickController {

    private final ContactClickRepository clicks;
    private final ObjectMapper json;
    private final RateLimiter limiter = new RateLimiter(60, Duration.ofMinutes(10), Clock.systemUTC());

    public PublicClickController(ContactClickRepository clicks, ObjectMapper json) {
        this.clicks = clicks;
        this.json = json;
    }

    @PostMapping(consumes = {MediaType.TEXT_PLAIN_VALUE, MediaType.APPLICATION_JSON_VALUE})
    public ResponseEntity<Void> record(@RequestBody String body, HttpServletRequest http) {
        if (body.length() > 1000 || !limiter.tryAcquire(http.getRemoteAddr())) {
            return ResponseEntity.noContent().build();
        }
        try {
            JsonNode n = json.readTree(body);
            ClickChannel channel = ClickChannel.valueOf(n.path("channel").asText().toUpperCase(Locale.ROOT));
            Style style = null;
            String s = n.path("style").asText("");
            if (!s.isBlank()) style = Style.valueOf(s.toUpperCase(Locale.ROOT));
            String page = n.path("page").asText(null);
            if (page != null && page.length() > 200) page = page.substring(0, 200);
            clicks.save(new ContactClick(channel, style, page));
        } catch (Exception ignored) {
            // Malformed tracking pings are dropped silently.
        }
        return ResponseEntity.noContent().build();
    }
}
