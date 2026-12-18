package com.gitanjali.api.common;

import java.util.Locale;

/** Where a student learns: Geeta visits the home (children only), or a live video call. */
public enum ClassMode {
    HOME,
    ONLINE;

    /** "home" / "online" in any case; blank means null. */
    public static ClassMode parse(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Choose home or online classes.");
        }
    }
}
