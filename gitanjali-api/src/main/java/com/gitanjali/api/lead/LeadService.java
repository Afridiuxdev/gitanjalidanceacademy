package com.gitanjali.api.lead;

import com.gitanjali.api.common.Style;
import com.gitanjali.api.program.ProgramRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeadService {

    private static final Pattern INDIAN_MOBILE = Pattern.compile("^[6-9]\\d{9}$");

    private final LeadRepository leads;
    private final ProgramRepository programs;
    private final Duration dedupeWindow;

    public LeadService(LeadRepository leads, ProgramRepository programs,
                       @Value("${app.leads.dedupe-minutes:30}") long dedupeMinutes) {
        this.leads = leads;
        this.programs = programs;
        this.dedupeWindow = Duration.ofMinutes(dedupeMinutes);
    }

    public record Result(Lead lead, boolean created) {}

    /**
     * Saves a website enquiry. A repeat submission from the same phone inside the dedupe window
     * updates that lead instead of creating a duplicate (people often press submit twice, or
     * change their mind about the batch).
     */
    @Transactional
    public Result submit(CreateLeadRequest req) {
        String phone = normalisePhone(req.phone());
        LeadIntent intent = parse(LeadIntent.class, req.intent(), "intent");
        Style style = parse(Style.class, req.style(), "style");
        String programId = blankToNull(req.programId());
        if (programId != null && !programs.existsById(programId)) {
            throw new IllegalArgumentException("Unknown class: " + programId);
        }

        var existing = leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(phone, Instant.now().minus(dedupeWindow));
        Lead lead = existing.orElseGet(Lead::new);
        boolean created = existing.isEmpty();

        lead.setName(req.name().trim());
        lead.setPhone(phone);
        lead.setAgeGroup(req.ageGroup().trim());
        if (programId != null) lead.setProgramId(programId);
        if (blankToNull(req.batch()) != null) lead.setBatchPref(req.batch().trim());
        // Never downgrade: someone who asked to enrol and then also asks for a trial stays ADMISSION.
        if (created || intent == LeadIntent.ADMISSION) lead.setIntent(intent);
        lead.setStyle(style);
        if (created) {
            lead.setSource(blankToDefault(req.source(), "website"));
            lead.setPage(blankToNull(req.page()));
            lead.setUtmSource(blankToNull(req.utmSource()));
            lead.setUtmMedium(blankToNull(req.utmMedium()));
            lead.setUtmCampaign(blankToNull(req.utmCampaign()));
        } else {
            lead.setSubmitCount(lead.getSubmitCount() + 1);
        }
        return new Result(leads.save(lead), created);
    }

    /** Accepts "98765 43210", "+91-98765-43210", "09876543210" and so on. */
    static String normalisePhone(String raw) {
        String digits = raw == null ? "" : raw.replaceAll("\\D", "");
        if (digits.length() > 10 && (digits.startsWith("91") || digits.startsWith("0"))) {
            digits = digits.substring(digits.length() - 10);
        }
        if (!INDIAN_MOBILE.matcher(digits).matches()) {
            throw new IllegalArgumentException("Enter a valid 10-digit Indian mobile number.");
        }
        return digits;
    }

    private static <E extends Enum<E>> E parse(Class<E> type, String value, String field) {
        try {
            return Enum.valueOf(type, value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new IllegalArgumentException("Invalid " + field + ": " + value);
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static String blankToDefault(String s, String def) {
        String v = blankToNull(s);
        return v == null ? def : v;
    }
}
