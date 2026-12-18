package com.gitanjali.api.lead;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Body of POST /api/public/leads, sent by the website's trial / admission form.
 * {@code website} is a honeypot: real visitors never see or fill it.
 */
public record CreateLeadRequest(
        @NotBlank(message = "Enter the student's name.") @Size(max = 100, message = "Name is too long.") String name,
        @NotBlank(message = "Enter a mobile number.") @Size(max = 20, message = "Enter a 10-digit mobile number.") String phone,
        @NotBlank(message = "Choose who the class is for.") @Size(max = 40) String ageGroup,
        @Size(max = 40) String programId,
        @Size(max = 160) String batch,
        @NotBlank(message = "Choose trial or enrol.") String intent,
        @NotBlank String style,
        @Size(max = 40) String source,
        @Size(max = 200) String page,
        @Size(max = 100) String utmSource,
        @Size(max = 100) String utmMedium,
        @Size(max = 100) String utmCampaign,
        String website) {}
