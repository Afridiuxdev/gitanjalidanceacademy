package com.gitanjali.api.batch;

import java.time.DayOfWeek;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Parses batch day labels such as "Mon, Wed, Fri", "Sat, Sun" or "Mon to Fri". */
public final class Days {

    private static final List<String> NAMES = List.of("mon", "tue", "wed", "thu", "fri", "sat", "sun");

    private Days() {}

    public static Set<DayOfWeek> parse(String label) {
        Set<DayOfWeek> out = EnumSet.noneOf(DayOfWeek.class);
        if (label == null) return out;
        String s = label.toLowerCase(Locale.ROOT).trim();
        String[] range = s.split("\\s+to\\s+");
        if (range.length == 2) {
            int a = index(range[0]), b = index(range[1]);
            if (a >= 0 && b >= 0) {
                for (int i = a; ; i = (i + 1) % 7) {
                    out.add(DayOfWeek.of(i + 1));
                    if (i == b) break;
                }
            }
            return out;
        }
        for (String part : s.split("[,&/]")) {
            int i = index(part);
            if (i >= 0) out.add(DayOfWeek.of(i + 1));
        }
        return out;
    }

    private static int index(String token) {
        String t = token.trim();
        if (t.length() < 3) return -1;
        return NAMES.indexOf(t.substring(0, 3));
    }
}
