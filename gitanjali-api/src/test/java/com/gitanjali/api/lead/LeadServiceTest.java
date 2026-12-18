package com.gitanjali.api.lead;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.gitanjali.api.common.Style;
import com.gitanjali.api.program.ProgramRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class LeadServiceTest {

    LeadRepository leads = mock(LeadRepository.class);
    ProgramRepository programs = mock(ProgramRepository.class);
    LeadService service = new LeadService(leads, programs, 30);

    @BeforeEach
    void setUp() {
        when(programs.existsById("kathak")).thenReturn(true);
        when(leads.save(any(Lead.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    static CreateLeadRequest req(String phone, String intent) {
        return new CreateLeadRequest("Asha", phone, "Child (under 13)", "kathak", "Tue, Thu", intent,
                "classical", null, "/classical", "instagram", null, null, null);
    }

    @ParameterizedTest
    @ValueSource(strings = {"9876543210", "98765 43210", "+91 98765-43210", "919876543210", "09876543210"})
    void normalisesIndianMobiles(String raw) {
        assertThat(LeadService.normalisePhone(raw)).isEqualTo("9876543210");
    }

    @ParameterizedTest
    @ValueSource(strings = {"12345", "5876543210", "98765432", "abcdefghij"})
    void rejectsInvalidMobiles(String raw) {
        assertThatThrownBy(() -> LeadService.normalisePhone(raw)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void createsNewLead() {
        when(leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(eq("9876543210"), any())).thenReturn(Optional.empty());

        var result = service.submit(req("98765 43210", "trial"));

        assertThat(result.created()).isTrue();
        Lead l = result.lead();
        assertThat(l.getPhone()).isEqualTo("9876543210");
        assertThat(l.getIntent()).isEqualTo(LeadIntent.TRIAL);
        assertThat(l.getStyle()).isEqualTo(Style.CLASSICAL);
        assertThat(l.getStatus()).isEqualTo(LeadStatus.NEW);
        assertThat(l.getUtmSource()).isEqualTo("instagram");
        assertThat(l.getSource()).isEqualTo("website");
    }

    @Test
    void mergesRepeatSubmissionAndNeverDowngradesIntent() {
        Lead existing = new Lead();
        existing.setIntent(LeadIntent.ADMISSION);
        when(leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(eq("9876543210"), any())).thenReturn(Optional.of(existing));

        var result = service.submit(req("9876543210", "trial"));

        assertThat(result.created()).isFalse();
        assertThat(result.lead().getSubmitCount()).isEqualTo(2);
        assertThat(result.lead().getIntent()).isEqualTo(LeadIntent.ADMISSION);
    }

    @Test
    void rejectsUnknownProgram() {
        var bad = new CreateLeadRequest("Asha", "9876543210", "Adult (18+)", "salsa", null, "trial",
                "freestyle", null, null, null, null, null, null);
        assertThatThrownBy(() -> service.submit(bad)).hasMessageContaining("Unknown class");
    }
}
