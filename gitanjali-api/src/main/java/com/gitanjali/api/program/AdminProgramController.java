package com.gitanjali.api.program;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.common.ConflictException;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.common.Style;
import com.gitanjali.api.student.StudentRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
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
@RequestMapping("/api/admin/programs")
public class AdminProgramController {

    public record ProgramForm(@NotBlank @Size(max = 80) String name, @NotNull Style style,
                              @NotBlank String summary, @NotBlank @Size(max = 60) String ages,
                              List<String> levels, @Size(max = 300) String imageUrl,
                              @Min(0) int monthlyFee, @Min(0) Integer homeFee, int sortOrder, boolean active) {}

    private final ProgramRepository programs;
    private final StudentRepository students;
    private final ObjectMapper json;

    public AdminProgramController(ProgramRepository programs, StudentRepository students, ObjectMapper json) {
        this.programs = programs;
        this.students = students;
        this.json = json;
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        return programs.findAllByOrderBySortOrderAscNameAsc().stream().map(this::view).toList();
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody ProgramForm f) {
        Program p = new Program();
        String id = slug(f.name());
        if (programs.existsById(id)) throw new ConflictException("A class with this name already exists.");
        p.setId(id);
        return ResponseEntity.status(HttpStatus.CREATED).body(view(programs.save(apply(p, f))));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable String id, @Valid @RequestBody ProgramForm f) {
        Program p = programs.findById(id).orElseThrow(() -> new NotFoundException("Class"));
        return view(programs.save(apply(p, f)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        Program p = programs.findById(id).orElseThrow(() -> new NotFoundException("Class"));
        if (students.existsByProgramId(id)) {
            throw new ConflictException("Students are enrolled in this class. Hide it from the website instead.");
        }
        programs.delete(p);
        programs.flush();
        return ResponseEntity.noContent().build();
    }

    private Program apply(Program p, ProgramForm f) {
        p.setName(f.name().trim());
        p.setStyle(f.style());
        p.setSummary(f.summary().trim());
        p.setAges(f.ages().trim());
        try {
            p.setLevels(json.writeValueAsString(f.levels() == null ? List.of() :
                    f.levels().stream().map(String::trim).filter(s -> !s.isEmpty()).toList()));
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid levels.");
        }
        p.setImageUrl(f.imageUrl() == null || f.imageUrl().isBlank() ? null : f.imageUrl().trim());
        p.setMonthlyFee(f.monthlyFee());
        p.setHomeFee(f.homeFee());
        p.setSortOrder(f.sortOrder());
        p.setActive(f.active());
        return p;
    }

    Map<String, Object> view(Program p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("name", p.getName());
        m.put("style", p.getStyle());
        m.put("summary", p.getSummary());
        m.put("ages", p.getAges());
        m.put("levels", levels(json, p.getLevels()));
        m.put("imageUrl", p.getImageUrl());
        m.put("monthlyFee", p.getMonthlyFee());
        m.put("homeFee", p.getHomeFee());
        m.put("sortOrder", p.getSortOrder());
        m.put("active", p.isActive());
        return m;
    }

    public static List<String> levels(ObjectMapper json, String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        try {
            JsonNode n = json.readTree(raw);
            return n.isArray() ? json.convertValue(n, json.getTypeFactory().constructCollectionType(List.class, String.class)) : List.of();
        } catch (Exception e) {
            return List.of();
        }
    }

    static String slug(String name) {
        String s = Normalizer.normalize(name, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (s.isEmpty()) throw new IllegalArgumentException("Enter a class name.");
        return s.length() > 40 ? s.substring(0, 40) : s;
    }
}
