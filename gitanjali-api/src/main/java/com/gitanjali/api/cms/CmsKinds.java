package com.gitanjali.api.cms;

import java.util.Map;
import java.util.Set;

/** The content lists the admin can edit, and the text fields each one must have. */
public final class CmsKinds {

    public static final Map<String, Set<String>> REQUIRED = Map.of(
            "teacher", Set.of("name", "role"),
            "testimonial", Set.of("quote", "name"),
            "faq", Set.of("q", "a"),
            "event", Set.of("name"),
            "gallery", Set.of("image"));

    private CmsKinds() {}

    public static void check(String kind) {
        if (!REQUIRED.containsKey(kind)) throw new IllegalArgumentException("Unknown content type: " + kind);
    }
}
