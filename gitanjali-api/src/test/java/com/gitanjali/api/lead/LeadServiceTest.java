package com.gitanjali.api.lead;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.common.Style;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import java.time.LocalDate;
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
        Program kathak = new Program();
        kathak.setId("kathak");
        kathak.setName("Kathak");
        kathak.setMonthlyFee(2000);
        kathak.setHomeFee(3000);
        Program zumba = new Program();
        zumba.setId("zumba");
        zumba.setName("Zumba");
        zumba.setMonthlyFee(1200);
        when(programs.findById("kathak")).thenReturn(Optional.of(kathak));
        when(programs.findById("zumba")).thenReturn(Optional.of(zumba));
        when(leads.save(any(Lead.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    static CreateLeadRequest req(String phone, String intent) {
        return new CreateLeadRequest("Asha", phone, "Child (under 13)", "kathak", "Tue, Thu", intent,
                "classical", null, "/classical", "instagram", null, null, null, "home");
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
        assertThat(l.getMode()).isEqualTo(ClassMode.HOME);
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
    void whatsappMessagesStaySeparateFromAdmissionsAndCanBeRetried() {
        Lead admission = new Lead();
        admission.setIntent(LeadIntent.ADMISSION);
        var request = new CreateLeadRequest("Asha", "+91 98765 43210", "Not specified", null, "What are your timings?",
                "whatsapp", null, "whatsapp-widget", "/", null, null, null, null, null);
        when(leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(eq("9876543210"), any()))
                .thenReturn(Optional.of(admission));
        var result = service.submit(request);
        assertThat(result.created()).isTrue();
        assertThat(result.lead().getIntent()).isEqualTo(LeadIntent.WHATSAPP);
        assertThat(result.lead().getBatchPref()).isEqualTo("What are your timings?");
        assertThat(result.lead().getMode()).isNull();
        assertThat(result.lead().getStyle()).isNull();
        assertThat(admission.getIntent()).isEqualTo(LeadIntent.ADMISSION);
        when(leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(eq("9876543210"), any()))
                .thenReturn(Optional.of(result.lead()));
        assertThat(service.submit(request).created()).isFalse();
        assertThat(service.submit(req("9876543210", "trial")).created()).isTrue();
    }

    @Test
    void rejectsUnknownProgram() {
        var bad = new CreateLeadRequest("Asha", "9876543210", "Adult (18+)", "salsa", null, "trial",
                "freestyle", null, null, null, null, null, null, "online");
        assertThatThrownBy(() -> service.submit(bad)).hasMessageContaining("Unknown class");
    }

    @Test
    void homeClassesAreForChildrenOnly() {
        var adult = new CreateLeadRequest("Ravi", "9876543210", "Adult (18+)", "kathak", null, "trial",
                "classical", null, null, null, null, null, null, "home");
        assertThatThrownBy(() -> service.submit(adult)).hasMessageContaining("Home classes are for children");
    }

    @Test
    void onlineOnlyClassCannotBeTakenAtHome() {
        var kid = new CreateLeadRequest("Asha", "9876543210", "Child (under 13)", "zumba", null, "trial",
                "freestyle", null, null, null, null, null, null, "home");
        assertThatThrownBy(() -> service.submit(kid)).hasMessageContaining("online only");
    }

    @Test
    void choreographyNeedsNoStyleAndKeepsEventDetails() {
        when(leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(eq("9876543210"), any())).thenReturn(Optional.empty());
        var req = new CreateLeadRequest("Meera", "9876543210", "Wedding", null, null, "choreography", null,
                null, "/choreography", null, null, null, null, null, "Wedding / sangeet", "2027-02-14", "10 to 20",
                "Adyar, Chennai");

        Lead l = service.submit(req).lead();

        assertThat(l.getIntent()).isEqualTo(LeadIntent.CHOREOGRAPHY);
        assertThat(l.getStyle()).isNull();
        assertThat(l.getMode()).isNull();
        assertThat(l.getEventDate()).isEqualTo(LocalDate.of(2027, 2, 14));
        assertThat(l.getEventPlace()).isEqualTo("Adyar, Chennai");
    }

    @Test
    void choreographyEnquiryDoesNotMergeIntoClassLead() {
        Lead classLead = new Lead();
        classLead.setIntent(LeadIntent.TRIAL);
        when(leads.findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(eq("9876543210"), any())).thenReturn(Optional.of(classLead));
        var req = new CreateLeadRequest("Meera", "9876543210", "School", null, null, "choreography", null,
                null, null, null, null, null, null, null, "School", null, null, null);

        assertThat(service.submit(req).created()).isTrue();
    }
}
