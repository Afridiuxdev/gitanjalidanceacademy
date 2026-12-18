package com.gitanjali.api.fee;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.common.ConflictException;
import com.gitanjali.api.lead.Lead;
import com.gitanjali.api.payment.Payment;
import com.gitanjali.api.payment.PaymentGateway;
import com.gitanjali.api.payment.PaymentPurpose;
import com.gitanjali.api.payment.PaymentRepository;
import com.gitanjali.api.payment.PaymentStatus;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.Student;
import com.gitanjali.api.student.StudentRepository;
import com.gitanjali.api.student.StudentStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

class FeeServiceTest {

    FeeInvoiceRepository invoices = mock(FeeInvoiceRepository.class);
    StudentRepository students = mock(StudentRepository.class);
    ProgramRepository programs = mock(ProgramRepository.class);
    PaymentRepository payments = mock(PaymentRepository.class);
    PaymentGateway gateway = mock(PaymentGateway.class);
    FeeService service;
    List<FeeInvoice> saved = new ArrayList<>();

    @BeforeEach
    void setUp() {
        service = new FeeService(invoices, students, programs, payments, gateway, new AppClock("Asia/Kolkata"),
                new ObjectMapper(), 10);
        when(invoices.save(any())).thenAnswer(a -> { saved.add(a.getArgument(0)); return a.getArgument(0); });
        Program kathak = new Program();
        kathak.setId("kathak");
        kathak.setName("Kathak");
        kathak.setMonthlyFee(1500);
        kathak.setHomeFee(2500);
        when(programs.findAll()).thenReturn(List.of(kathak));
        when(programs.findById("kathak")).thenReturn(Optional.of(kathak));
    }

    private static Student student(long id, StudentStatus status, Integer fee, LocalDate joined) {
        Student s = new Student();
        ReflectionTestUtils.setField(s, "id", id);
        s.setName("Student " + id);
        s.setPhone("98765432" + (10 + id));
        s.setProgramId("kathak");
        s.setStatus(status);
        s.setMonthlyFee(fee);
        s.setJoinedOn(joined);
        return s;
    }

    @Test
    void generateMonthBillsOnlyActiveStudentsOnceAndHonoursFeeOverride() {
        YearMonth dec = YearMonth.of(2026, 12);
        when(students.findAll()).thenReturn(List.of(
                student(1, StudentStatus.ACTIVE, null, LocalDate.of(2026, 1, 5)),
                student(2, StudentStatus.ACTIVE, 1200, LocalDate.of(2026, 3, 1)),
                student(3, StudentStatus.PAUSED, null, LocalDate.of(2026, 1, 5)),
                student(4, StudentStatus.ACTIVE, null, LocalDate.of(2027, 1, 2)),
                student(5, StudentStatus.ACTIVE, null, LocalDate.of(2026, 2, 1))));
        when(invoices.existsByStudentIdAndKindAndPeriod(anyLong(), eq(InvoiceKind.MONTHLY), eq("2026-12")))
                .thenAnswer(a -> a.getArgument(0, Long.class) == 5L);

        assertThat(service.generateMonth(dec)).isEqualTo(2);
        assertThat(saved).extracting(FeeInvoice::getStudentId).containsExactly(1L, 2L);
        assertThat(saved).extracting(FeeInvoice::getAmount).containsExactly(1500, 1200);
        assertThat(saved.get(0).getDueOn()).isEqualTo(LocalDate.of(2026, 12, 10));
        assertThat(saved.get(0).getDescription()).isEqualTo("Kathak fee, December 2026");
    }

    @Test
    void homeStudentsAreBilledTheHomeFee() {
        Student home = student(1, StudentStatus.ACTIVE, null, LocalDate.of(2026, 1, 5));
        home.setMode(ClassMode.HOME);
        when(students.findAll()).thenReturn(List.of(home, student(2, StudentStatus.ACTIVE, null, LocalDate.of(2026, 1, 5))));

        service.generateMonth(YearMonth.of(2026, 12));

        assertThat(saved).extracting(FeeInvoice::getAmount).containsExactly(2500, 1500);
    }

    @Test
    void onlinePaymentCannotBeUndoneFromAdmin() {
        FeeInvoice i = new FeeInvoice();
        i.setStatus(InvoiceStatus.PAID);
        i.setPaidVia(PaidVia.RAZORPAY);
        when(invoices.findById(7L)).thenReturn(Optional.of(i));
        assertThatThrownBy(() -> service.setStatus(7L, InvoiceStatus.DUE, null)).isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> service.delete(7L)).isInstanceOf(ConflictException.class);
    }

    @Test
    void linkPaidIsIdempotent() {
        FeeInvoice i = new FeeInvoice();
        i.setLinkId("plink_1");
        when(invoices.findByLinkId("plink_1")).thenReturn(Optional.of(i));
        when(payments.findByRazorpayLinkId("plink_1")).thenReturn(Optional.empty());

        service.linkPaid("plink_1", "pay_1");
        service.linkPaid("plink_1", "pay_1");

        assertThat(i.getStatus()).isEqualTo(InvoiceStatus.PAID);
        assertThat(i.getPaidVia()).isEqualTo(PaidVia.RAZORPAY);
        assertThat(i.getPaymentRef()).isEqualTo("pay_1");
        verify(invoices, times(1)).save(i);
    }

    @Test
    void admissionPaymentBecomesTwoPaidFeesOnEnrolment() {
        Lead lead = new Lead();
        ReflectionTestUtils.setField(lead, "id", 40L);
        Payment p = new Payment();
        p.setPurpose(PaymentPurpose.ADMISSION);
        p.setStatus(PaymentStatus.PAID);
        p.setAmount(2500);
        p.setBreakdown("{\"admissionFee\":1000,\"firstMonth\":1500}");
        p.setRazorpayPaymentId("pay_A");
        p.setPaidAt(Instant.parse("2026-12-02T06:00:00Z"));
        when(payments.findFirstByLeadIdAndPurposeAndStatusOrderByPaidAtDesc(40L, PaymentPurpose.ADMISSION, PaymentStatus.PAID))
                .thenReturn(Optional.of(p));

        service.recordAdmissionPayment(lead, student(9, StudentStatus.ACTIVE, null, LocalDate.of(2026, 12, 2)));

        assertThat(saved).hasSize(2);
        assertThat(saved).extracting(FeeInvoice::getKind).containsExactly(InvoiceKind.ADMISSION, InvoiceKind.MONTHLY);
        assertThat(saved).extracting(FeeInvoice::getAmount).containsExactly(1000, 1500);
        assertThat(saved).allMatch(f -> f.getStatus() == InvoiceStatus.PAID && "pay_A".equals(f.getPaymentRef()));
        assertThat(saved.get(1).getPeriod()).isEqualTo("2026-12");
    }

    @Test
    void enrolmentWithoutOnlinePaymentCreatesNothing() {
        Lead lead = new Lead();
        ReflectionTestUtils.setField(lead, "id", 41L);
        when(payments.findFirstByLeadIdAndPurposeAndStatusOrderByPaidAtDesc(any(), any(), any())).thenReturn(Optional.empty());
        service.recordAdmissionPayment(lead, student(10, StudentStatus.ACTIVE, null, null));
        verify(invoices, never()).save(any());
    }

    @Test
    void paymentLinkIsReusedWhileStillOpen() {
        FeeInvoice i = new FeeInvoice();
        ReflectionTestUtils.setField(i, "id", 3L);
        i.setLinkUrl("https://rzp.io/i/abc");
        when(invoices.findById(3L)).thenReturn(Optional.of(i));
        FeeService.LinkResult r = service.paymentLink(3L);
        assertThat(r.reused()).isTrue();
        verify(gateway, never()).createPaymentLink(any(Integer.class), any(), any(), any(), any(), any());
        ArgumentCaptor<FeeInvoice> none = ArgumentCaptor.forClass(FeeInvoice.class);
        verify(invoices, never()).save(none.capture());
    }
}
