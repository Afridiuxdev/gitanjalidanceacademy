package com.gitanjali.api.lead;

import com.fasterxml.jackson.databind.JsonNode;
import com.gitanjali.api.batch.Batch;
import com.gitanjali.api.batch.BatchRepository;
import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.common.Style;
import com.gitanjali.api.fee.FeeService;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.Student;
import com.gitanjali.api.student.StudentRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/leads")
public class AdminLeadController {

    public record LeadView(Long id, String name, String phone, String ageGroup, String programId, String programName,
                           String batchPref, LeadIntent intent, Style style, ClassMode mode, String eventType,
                           LocalDate eventDate, String groupSize, String eventPlace, LeadStatus status, String source,
                           String page, String utmSource, String utmMedium, String utmCampaign, LocalDate followUpOn,
                           String notes, int submitCount, Integer paidAmount, Instant paidAt,
                           Instant createdAt, Instant updatedAt) {}

    public record ConvertRequest(Long batchId, LocalDate joinedOn, Integer monthlyFee, String guardianName, String mode) {}

    private final LeadRepository leads;
    private final ProgramRepository programs;
    private final BatchRepository batches;
    private final StudentRepository students;
    private final AppClock clock;
    private final FeeService fees;

    public AdminLeadController(LeadRepository leads, ProgramRepository programs, BatchRepository batches,
                               StudentRepository students, AppClock clock, FeeService fees) {
        this.fees = fees;
        this.leads = leads;
        this.programs = programs;
        this.batches = batches;
        this.students = students;
        this.clock = clock;
    }

    Map<String, String> programNames() {
        return programs.findAll().stream().collect(Collectors.toMap(Program::getId, Program::getName));
    }

    public static LeadView view(Lead l, Map<String, String> names) {
        return new LeadView(l.getId(), l.getName(), l.getPhone(), l.getAgeGroup(), l.getProgramId(),
                l.getProgramId() == null ? null : names.getOrDefault(l.getProgramId(), l.getProgramId()),
                l.getBatchPref(), l.getIntent(), l.getStyle(), l.getMode(), l.getEventType(), l.getEventDate(),
                l.getGroupSize(), l.getEventPlace(), l.getStatus(), l.getSource(), l.getPage(),
                l.getUtmSource(), l.getUtmMedium(), l.getUtmCampaign(), l.getFollowUpOn(), l.getNotes(),
                l.getSubmitCount(), l.getPaidAmount(), l.getPaidAt(), l.getCreatedAt(), l.getUpdatedAt());
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) LeadStatus status,
                                    @RequestParam(required = false) String style,
                                    @RequestParam(required = false) LeadIntent intent,
                                    @RequestParam(required = false) String q,
                                    @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "25") int size) {
        Style st = style == null || style.isBlank() ? null : Style.valueOf(style.toUpperCase(Locale.ROOT));
        String query = q == null || q.isBlank() ? null : q.trim();
        Page<Lead> p = leads.search(status, st, intent, query, PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100)));
        var names = programNames();
        return Map.of("items", p.getContent().stream().map(l -> view(l, names)).toList(),
                "total", p.getTotalElements(), "page", p.getNumber(), "size", p.getSize());
    }

    @GetMapping("/{id}")
    public LeadView get(@PathVariable Long id) {
        return view(find(id), programNames());
    }

    /** Partial update. Send only the fields to change; "followUpOn": null clears the follow-up date. */
    @PatchMapping("/{id}")
    @Transactional
    public LeadView update(@PathVariable Long id, @RequestBody JsonNode body) {
        Lead l = find(id);
        if (body.hasNonNull("status")) l.setStatus(LeadStatus.valueOf(body.get("status").asText()));
        if (body.has("followUpOn")) {
            String v = body.get("followUpOn").asText("");
            l.setFollowUpOn(body.get("followUpOn").isNull() || v.isBlank() ? null : LocalDate.parse(v));
        }
        if (body.has("notes")) l.setNotes(body.get("notes").isNull() ? null : body.get("notes").asText());
        if (body.hasNonNull("name")) l.setName(body.get("name").asText().trim());
        if (body.has("programId")) {
            String pid = body.get("programId").asText("");
            if (!pid.isBlank() && !programs.existsById(pid)) throw new IllegalArgumentException("Unknown class: " + pid);
            l.setProgramId(pid.isBlank() ? null : pid);
        }
        if (body.has("batchPref")) l.setBatchPref(body.get("batchPref").asText(null));
        if (body.has("mode")) l.setMode(ClassMode.parse(body.get("mode").asText("")));
        return view(leads.save(l), programNames());
    }

    /** Turns a lead into a student and marks the lead ENROLLED. */
    @PostMapping("/{id}/convert")
    @Transactional
    public Map<String, Object> convert(@PathVariable Long id, @RequestBody ConvertRequest req) {
        Lead l = find(id);
        if (l.getIntent() == LeadIntent.CHOREOGRAPHY) {
            throw new IllegalArgumentException("Choreography enquiries are not class students. Mark the lead enrolled instead.");
        }
        if (l.getProgramId() == null) throw new IllegalArgumentException("Pick the class for this lead first.");
        Student s = new Student();
        s.setName(l.getName());
        s.setPhone(l.getPhone());
        s.setAgeGroup(l.getAgeGroup());
        s.setGuardianName(blank(req.guardianName()) ? null : req.guardianName().trim());
        s.setProgramId(l.getProgramId());
        ClassMode mode = ClassMode.parse(req.mode());
        s.setMode(mode != null ? mode : (l.getMode() != null ? l.getMode() : ClassMode.ONLINE));
        if (req.batchId() != null) {
            Batch b = batches.findById(req.batchId()).orElseThrow(() -> new NotFoundException("Batch"));
            if (!b.getProgramId().equals(l.getProgramId())) {
                throw new IllegalArgumentException("That batch is for a different class.");
            }
            s.setBatchId(b.getId());
        }
        s.setJoinedOn(req.joinedOn() == null ? clock.today() : req.joinedOn());
        s.setMonthlyFee(req.monthlyFee());
        s.setLeadId(l.getId());
        s = students.save(s);
        // Paid online at admission? Record it as paid fees on the new student.
        fees.recordAdmissionPayment(l, s);
        l.setStatus(LeadStatus.ENROLLED);
        l.setFollowUpOn(null);
        leads.save(l);
        return Map.of("studentId", s.getId());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        leads.delete(find(id));
        return ResponseEntity.noContent().build();
    }

    private Lead find(Long id) {
        return leads.findById(id).orElseThrow(() -> new NotFoundException("Lead"));
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    static <T> Map<Long, T> byId(List<T> list, Function<T, Long> id) {
        return list.stream().collect(Collectors.toMap(id, t -> t));
    }
}
