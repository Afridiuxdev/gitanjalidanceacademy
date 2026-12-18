package com.gitanjali.api.lead;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Body of POST /api/public/leads, sent by the website's trial / admission form.
 * {@code website} is a honeypot: real visitors never see or fill it.
 * {@code mode} is HOME (children only, a class that has a home fee) or ONLINE. The event fields are for
 * CHOREOGRAPHY enquiries (weddings, events, schools, colleges), which need no style or class.
 */
public record CreateLeadRequest(
        @NotBlank(message = "Enter the student's name.") @Size(max = 100, message = "Name is too long.") String name,
        @NotBlank(message = "Enter a mobile number.") @Size(max = 20, message = "Enter a 10-digit mobile number.") String phone,
        @NotBlank(message = "Choose who the class is for.") @Size(max = 40) String ageGroup,
        @Size(max = 40) String programId,
        @Size(max = 160) String batch,
        @NotBlank(message = "Choose trial or enrol.") String intent,
        String style,
        @Size(max = 40) String source,
        @Size(max = 200) String page,
        @Size(max = 100) String utmSource,
        @Size(max = 100) String utmMedium,
        @Size(max = 100) String utmCampaign,
        String website,
        @Size(max = 10) String mode,
        @Size(max = 40) String eventType,
        @Size(max = 10) String eventDate,
        @Size(max = 40) String groupSize,
        @Size(max = 120) String eventPlace) {

    /** A class enquiry without choreography details (used by tests and the admission flow). */
    public CreateLeadRequest(String name, String phone, String ageGroup, String programId, String batch, String intent,
                             String style, String source, String page, String utmSource, String utmMedium,
                             String utmCampaign, String website, String mode) {
        this(name, phone, ageGroup, programId, batch, intent, style, source, page, utmSource, utmMedium, utmCampaign,
                website, mode, null, null, null, null);
    }
}
