package com.gitanjali.api.lead;

import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.common.Style;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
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
        boolean choreography = intent == LeadIntent.CHOREOGRAPHY;
        boolean classBooking = intent == LeadIntent.TRIAL || intent == LeadIntent.ADMISSION;
        Style style = blankToNull(req.style()) == null ? null : parse(Style.class, req.style(), "style");
        if (style == null && classBooking) throw new IllegalArgumentException("Invalid style: " + req.style());
        String programId = classBooking ? blankToNull(req.programId()) : null;
        Program program = programId == null ? null : programs.findById(programId)
                .orElseThrow(() -> new IllegalArgumentException("Unknown class: " + programId));
        ClassMode mode = classBooking ? ClassMode.parse(req.mode()) : null;
        if (mode == ClassMode.HOME) {
            if (!req.ageGroup().trim().toLowerCase(Locale.ROOT).startsWith("child")) {
                throw new IllegalArgumentException("Home classes are for children. Teens and adults learn on video call.");
            }
            if (program != null && program.getHomeFee() == null) {
                throw new IllegalArgumentException(program.getName() + " is taught online only.");
            }
        }
        LocalDate eventDate = null;
        if (choreography && blankToNull(req.eventDate()) != null) {
            try {
                eventDate = LocalDate.parse(req.eventDate().trim());
            } catch (DateTimeParseException e) {
                throw new IllegalArgumentException("Enter the event date as a date.");
            }
        }

        // Only trial and admission requests may merge across intents.
        var existing = leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(phone, Instant.now().minus(dedupeWindow))
                .filter(l -> l.getIntent() == intent || (classBooking &&
                        (l.getIntent() == LeadIntent.TRIAL || l.getIntent() == LeadIntent.ADMISSION)));
        Lead lead = existing.orElseGet(Lead::new);
        boolean created = existing.isEmpty();

        lead.setName(req.name().trim());
        lead.setPhone(phone);
        lead.setAgeGroup(req.ageGroup().trim());
        if (programId != null) lead.setProgramId(programId);
        if (blankToNull(req.batch()) != null) lead.setBatchPref(req.batch().trim());
        // Never downgrade: someone who asked to enrol and then also asks for a trial stays ADMISSION.
        if (created || intent == LeadIntent.ADMISSION) lead.setIntent(intent);
        if (style != null || created) lead.setStyle(style);
        if (mode != null) lead.setMode(mode);
        if (choreography) {
            lead.setEventType(blankToNull(req.eventType()));
            lead.setEventDate(eventDate);
            lead.setGroupSize(blankToNull(req.groupSize()));
            lead.setEventPlace(blankToNull(req.eventPlace()));
        }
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
