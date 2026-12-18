package com.gitanjali.api.lead;

public enum LeadIntent {
    /** Wants to try one free class first. */
    TRIAL,
    /** Wants to join straight away (fee payment link follows, Phase 4). */
    ADMISSION,
    /** Wants Geeta to choreograph a wedding, event, school or college performance. */
    CHOREOGRAPHY,
    /** General enquiry from the WhatsApp widget, before a class is chosen. */
    WHATSAPP
}
