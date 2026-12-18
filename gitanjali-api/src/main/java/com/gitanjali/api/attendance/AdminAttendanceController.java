package com.gitanjali.api.attendance;

import com.gitanjali.api.batch.Batch;
import com.gitanjali.api.batch.BatchRepository;
import com.gitanjali.api.batch.Days;
import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.Student;
import com.gitanjali.api.student.StudentRepository;
import com.gitanjali.api.student.StudentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/attendance")
public class AdminAttendanceController {

    public record Mark(@NotNull Long studentId, boolean present) {}

    public record SaveRequest(@NotNull Long batchId, @NotNull LocalDate date, @NotNull List<@Valid Mark> marks) {}

    private final AttendanceRepository attendance;
    private final BatchRepository batches;
    private final StudentRepository students;
    private final ProgramRepository programs;
    private final AppClock clock;

    public AdminAttendanceController(AttendanceRepository attendance, BatchRepository batches,
                                     StudentRepository students, ProgramRepository programs, AppClock clock) {
        this.attendance = attendance;
        this.batches = batches;
        this.students = students;
        this.programs = programs;
        this.clock = clock;
    }

    /** Batches that meet on the given day (default today), for the quick "mark attendance" screen. */
    @GetMapping("/day")
    public Map<String, Object> day(@RequestParam(required = false) LocalDate date) {
        LocalDate d = date == null ? clock.today() : date;
        Map<String, String> names = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Program::getName));
        List<Map<String, Object>> list = batches.findAllByOrderByProgramIdAscIdAsc().stream()
                .filter(Batch::isActive)
                .filter(b -> Days.parse(b.getDays()).contains(d.getDayOfWeek()))
                .map(b -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId());
                    m.put("programName", names.getOrDefault(b.getProgramId(), b.getProgramId()));
                    m.put("label", b.label());
                    m.put("timeLabel", b.getTimeLabel());
                    m.put("enrolled", students.countByBatchIdAndStatus(b.getId(), StudentStatus.ACTIVE));
                    m.put("marked", !attendance.findByBatchIdAndClassDate(b.getId(), d).isEmpty());
                    return m;
                }).toList();
        return Map.of("date", d, "batches", list);
    }

    /** Active students of a batch with their mark for the date (null = not marked yet). */
    @GetMapping
    public Map<String, Object> sheet(@RequestParam Long batchId, @RequestParam(required = false) LocalDate date) {
        LocalDate d = date == null ? clock.today() : date;
        Batch b = batches.findById(batchId).orElseThrow(() -> new NotFoundException("Batch"));
        Map<Long, Boolean> marks = attendance.findByBatchIdAndClassDate(batchId, d).stream()
                .collect(Collectors.toMap(Attendance::getStudentId, Attendance::isPresent));
        List<Map<String, Object>> rows = students.findByBatchIdAndStatusOrderByNameAsc(batchId, StudentStatus.ACTIVE).stream()
                .map(s -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("studentId", s.getId());
                    m.put("name", s.getName());
                    m.put("present", marks.get(s.getId()));
                    return m;
                }).toList();
        return Map.of("batchId", b.getId(), "label", b.label(), "date", d, "students", rows);
    }

    @PutMapping
    @Transactional
    public Map<String, Object> save(@Valid @RequestBody SaveRequest req) {
        if (req.date().isAfter(clock.today())) throw new IllegalArgumentException("Attendance cannot be marked for a future date.");
        batches.findById(req.batchId()).orElseThrow(() -> new NotFoundException("Batch"));
        Set<Long> allowed = students.findByBatchIdAndStatusOrderByNameAsc(req.batchId(), StudentStatus.ACTIVE).stream()
                .map(Student::getId).collect(Collectors.toSet());
        Map<Long, Attendance> existing = attendance.findByBatchIdAndClassDate(req.batchId(), req.date()).stream()
                .collect(Collectors.toMap(Attendance::getStudentId, Function.identity()));
        int saved = 0;
        for (Mark m : req.marks()) {
            if (!allowed.contains(m.studentId())) continue;
            Attendance a = existing.get(m.studentId());
            if (a == null) a = new Attendance(req.batchId(), m.studentId(), req.date(), m.present());
            else a.setPresent(m.present());
            attendance.save(a);
            saved++;
        }
        return Map.of("saved", saved);
    }
}
