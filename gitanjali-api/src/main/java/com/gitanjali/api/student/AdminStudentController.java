package com.gitanjali.api.student;

import com.gitanjali.api.attendance.AttendanceRepository;
import com.gitanjali.api.batch.Batch;
import com.gitanjali.api.batch.BatchRepository;
import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.fee.FeeInvoiceRepository;
import com.gitanjali.api.fee.InvoiceStatus;
import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/students")
public class AdminStudentController {

    public record StudentForm(
            @NotBlank(message = "Enter the student's name.") @Size(max = 100) String name,
            @NotBlank(message = "Enter a mobile number.") String phone,
            @Size(max = 100) String guardianName,
            @Size(max = 40) String ageGroup,
            LocalDate dateOfBirth,
            @NotBlank(message = "Choose a class.") String programId,
            String mode,
            Long batchId,
            LocalDate joinedOn,
            StudentStatus status,
            @Min(value = 0, message = "Fee cannot be negative.") Integer monthlyFee,
            String notes) {}

    private final StudentRepository students;
    private final ProgramRepository programs;
    private final BatchRepository batches;
    private final AttendanceRepository attendance;
    private final AppClock clock;
    private final FeeInvoiceRepository fees;

    public AdminStudentController(StudentRepository students, ProgramRepository programs, BatchRepository batches,
                                  AttendanceRepository attendance, AppClock clock, FeeInvoiceRepository fees) {
        this.fees = fees;
        this.students = students;
        this.programs = programs;
        this.batches = batches;
        this.attendance = attendance;
        this.clock = clock;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) StudentStatus status,
                                    @RequestParam(required = false) String programId,
                                    @RequestParam(required = false) Long batchId,
                                    @RequestParam(required = false) String q,
                                    @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "50") int size) {
        Page<Student> p = students.search(status, blankToNull(programId), batchId, blankToNull(q),
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 200)));
        var progs = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Function.identity()));
        var bats = batches.findAll().stream().collect(Collectors.toMap(Batch::getId, Function.identity()));
        return Map.of("items", p.getContent().stream().map(s -> view(s, progs, bats)).toList(),
                "total", p.getTotalElements(), "page", p.getNumber(), "size", p.getSize());
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable Long id) {
        Student s = find(id);
        var progs = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Function.identity()));
        var bats = batches.findAll().stream().collect(Collectors.toMap(Batch::getId, Function.identity()));
        Map<String, Object> out = view(s, progs, bats);
        LocalDate from = clock.today().minusDays(30);
        long marked = attendance.countMarked(id, from);
        long present = attendance.countPresent(id, from);
        out.put("attendance30d", Map.of("marked", marked, "present", present));
        out.put("recentAttendance", attendance.findTop30ByStudentIdOrderByClassDateDesc(id).stream()
                .map(a -> Map.of("date", a.getClassDate(), "present", a.isPresent())).toList());
        var history = fees.findByStudentIdOrderByDueOnDescIdDesc(id);
        LocalDate today = clock.today();
        out.put("feesOutstanding", history.stream().filter(f -> f.getStatus() == InvoiceStatus.DUE).mapToLong(f -> f.getAmount()).sum());
        out.put("fees", history.stream().limit(24).map(f -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", f.getId());
            m.put("description", f.getDescription());
            m.put("amount", f.getAmount());
            m.put("status", f.getStatus());
            m.put("dueOn", f.getDueOn());
            m.put("overdue", f.getStatus() == InvoiceStatus.DUE && f.getDueOn().isBefore(today));
            m.put("paidAt", f.getPaidAt());
            m.put("paidVia", f.getPaidVia());
            return m;
        }).toList());
        return out;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody StudentForm f) {
        Student s = apply(new Student(), f);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", students.save(s).getId()));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @Valid @RequestBody StudentForm f) {
        students.save(apply(find(id), f));
        return get(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        students.delete(find(id));
        return ResponseEntity.noContent().build();
    }

    private Student apply(Student s, StudentForm f) {
        Program p = programs.findById(f.programId()).orElseThrow(() -> new IllegalArgumentException("Unknown class."));
        if (f.batchId() != null) {
            Batch b = batches.findById(f.batchId()).orElseThrow(() -> new IllegalArgumentException("Unknown batch."));
            if (!b.getProgramId().equals(p.getId())) throw new IllegalArgumentException("That batch is for a different class.");
        }
        s.setName(f.name().trim());
        s.setPhone(normalisePhone(f.phone()));
        s.setGuardianName(blankToNull(f.guardianName()));
        s.setAgeGroup(blankToNull(f.ageGroup()));
        s.setDateOfBirth(f.dateOfBirth());
        s.setProgramId(p.getId());
        ClassMode mode = ClassMode.parse(f.mode());
        if (mode != null) s.setMode(mode);
        s.setBatchId(f.batchId());
        s.setJoinedOn(f.joinedOn() != null ? f.joinedOn() : (s.getJoinedOn() != null ? s.getJoinedOn() : clock.today()));
        if (f.status() != null) s.setStatus(f.status());
        s.setMonthlyFee(f.monthlyFee());
        s.setNotes(blankToNull(f.notes()));
        return s;
    }

    static Map<String, Object> view(Student s, Map<String, Program> progs, Map<Long, Batch> bats) {
        Program p = progs.get(s.getProgramId());
        Batch b = s.getBatchId() == null ? null : bats.get(s.getBatchId());
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.getId());
        m.put("name", s.getName());
        m.put("phone", s.getPhone());
        m.put("guardianName", s.getGuardianName());
        m.put("ageGroup", s.getAgeGroup());
        m.put("dateOfBirth", s.getDateOfBirth());
        m.put("programId", s.getProgramId());
        m.put("programName", p == null ? s.getProgramId() : p.getName());
        m.put("mode", s.getMode());
        m.put("batchId", s.getBatchId());
        m.put("batchLabel", b == null ? null : b.label());
        m.put("joinedOn", s.getJoinedOn());
        m.put("status", s.getStatus());
        m.put("monthlyFee", s.getMonthlyFee());
        m.put("effectiveFee", s.getMonthlyFee() != null ? s.getMonthlyFee() : (p == null ? null : p.feeFor(s.getMode())));
        m.put("notes", s.getNotes());
        m.put("leadId", s.getLeadId());
        return m;
    }

    static String normalisePhone(String raw) {
        String d = raw == null ? "" : raw.replaceAll("\\D", "");
        if (d.length() > 10 && (d.startsWith("91") || d.startsWith("0"))) d = d.substring(d.length() - 10);
        if (!d.matches("^[6-9]\\d{9}$")) throw new IllegalArgumentException("Enter a valid 10-digit Indian mobile number.");
        return d;
    }

    private Student find(Long id) {
        return students.findById(id).orElseThrow(() -> new NotFoundException("Student"));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
