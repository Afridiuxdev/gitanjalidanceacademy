package com.gitanjali.api.batch;

import com.gitanjali.api.common.ConflictException;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.StudentRepository;
import com.gitanjali.api.student.StudentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/batches")
public class AdminBatchController {

    public record BatchForm(@NotBlank String programId,
                            @NotBlank(message = "Enter the days, e.g. Mon, Wed, Fri") @Size(max = 40) String days,
                            @NotBlank(message = "Enter the time, e.g. 5:00 to 6:00 pm") @Size(max = 40) String timeLabel,
                            @NotBlank(message = "Enter who it is for, e.g. Kids 5 to 9") @Size(max = 60) String groupLabel,
                            @Min(value = 1, message = "Capacity must be at least 1.") int capacity,
                            boolean active) {}

    private final BatchRepository batches;
    private final ProgramRepository programs;
    private final StudentRepository students;

    public AdminBatchController(BatchRepository batches, ProgramRepository programs, StudentRepository students) {
        this.batches = batches;
        this.programs = programs;
        this.students = students;
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        Map<String, String> names = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Program::getName));
        return batches.findAllByOrderByProgramIdAscIdAsc().stream().map(b -> view(b, names)).toList();
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody BatchForm f) {
        Batch b = batches.save(apply(new Batch(), f));
        return ResponseEntity.status(HttpStatus.CREATED).body(view(b, Map.of()));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @Valid @RequestBody BatchForm f) {
        Batch b = batches.findById(id).orElseThrow(() -> new NotFoundException("Batch"));
        return view(batches.save(apply(b, f)), Map.of());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        Batch b = batches.findById(id).orElseThrow(() -> new NotFoundException("Batch"));
        if (students.existsByBatchId(id)) {
            throw new ConflictException("Students are assigned to this batch. Move them or hide the batch instead.");
        }
        batches.delete(b);
        batches.flush();
        return ResponseEntity.noContent().build();
    }

    private Batch apply(Batch b, BatchForm f) {
        if (!programs.existsById(f.programId())) throw new IllegalArgumentException("Unknown class.");
        if (Days.parse(f.days()).isEmpty()) {
            throw new IllegalArgumentException("Days not recognised. Use e.g. \"Mon, Wed, Fri\" or \"Mon to Fri\".");
        }
        b.setProgramId(f.programId());
        b.setDays(f.days().trim());
        b.setTimeLabel(f.timeLabel().trim());
        b.setGroupLabel(f.groupLabel().trim());
        b.setCapacity(f.capacity());
        b.setActive(f.active());
        return b;
    }

    Map<String, Object> view(Batch b, Map<String, String> names) {
        long enrolled = students.countByBatchIdAndStatus(b.getId(), StudentStatus.ACTIVE);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", b.getId());
        m.put("programId", b.getProgramId());
        m.put("programName", names.getOrDefault(b.getProgramId(), b.getProgramId()));
        m.put("days", b.getDays());
        m.put("timeLabel", b.getTimeLabel());
        m.put("groupLabel", b.getGroupLabel());
        m.put("label", b.label());
        m.put("capacity", b.getCapacity());
        m.put("enrolled", enrolled);
        m.put("seatsLeft", Math.max(0, b.getCapacity() - enrolled));
        m.put("active", b.isActive());
        return m;
    }
}
