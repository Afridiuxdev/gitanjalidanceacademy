package com.gitanjali.api.lead;

/** Pipeline the admin moves a lead through. */
public enum LeadStatus {
    NEW,
    CONTACTED,
    TRIAL_BOOKED,
    TRIAL_DONE,
    ENROLLED,
    LOST
}
