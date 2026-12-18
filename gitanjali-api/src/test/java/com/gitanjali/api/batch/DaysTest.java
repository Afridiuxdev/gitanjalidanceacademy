package com.gitanjali.api.batch;

import static java.time.DayOfWeek.*;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class DaysTest {

    @Test
    void parsesListsRangesAndJunk() {
        assertThat(Days.parse("Mon, Wed, Fri")).containsExactlyInAnyOrder(MONDAY, WEDNESDAY, FRIDAY);
        assertThat(Days.parse("Sat, Sun")).containsExactlyInAnyOrder(SATURDAY, SUNDAY);
        assertThat(Days.parse("Mon to Fri")).containsExactlyInAnyOrder(MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY);
        assertThat(Days.parse("Fri to Mon")).containsExactlyInAnyOrder(FRIDAY, SATURDAY, SUNDAY, MONDAY);
        assertThat(Days.parse("Tuesday & Thursday")).containsExactlyInAnyOrder(TUESDAY, THURSDAY);
        assertThat(Days.parse("Sat")).containsExactly(SATURDAY);
        assertThat(Days.parse("whenever")).isEmpty();
        assertThat(Days.parse(null)).isEmpty();
    }
}
