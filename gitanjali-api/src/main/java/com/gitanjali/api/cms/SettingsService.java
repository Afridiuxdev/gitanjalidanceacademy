package com.gitanjali.api.cms;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

/** Typed reads of the "site" settings the backend itself needs. */
@Service
public class SettingsService {

    private final SiteSettingRepository settings;
    private final ObjectMapper json;

    public SettingsService(SiteSettingRepository settings, ObjectMapper json) {
        this.settings = settings;
        this.json = json;
    }

    public JsonNode site() {
        try {
            return json.readTree(settings.findById("site").map(SiteSetting::getValue).orElse("{}"));
        } catch (Exception e) {
            return json.createObjectNode();
        }
    }

    public int admissionFee() {
        return Math.max(0, site().path("admissionFee").asInt(0));
    }
}
