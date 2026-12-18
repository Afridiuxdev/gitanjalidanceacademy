package com.gitanjali.api.site;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitanjali.api.batch.Batch;
import com.gitanjali.api.batch.BatchRepository;
import com.gitanjali.api.cms.CmsItem;
import com.gitanjali.api.cms.CmsItemRepository;
import com.gitanjali.api.cms.SiteSetting;
import com.gitanjali.api.cms.SiteSettingRepository;
import com.gitanjali.api.payment.PaymentGateway;
import com.gitanjali.api.program.AdminProgramController;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.StudentRepository;
import com.gitanjali.api.student.StudentStatus;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Everything the public website renders, in one call. Only active items are included. */
@RestController
@RequestMapping("/api/public/site")
public class PublicSiteController {

    private final SiteSettingRepository settings;
    private final ProgramRepository programs;
    private final BatchRepository batches;
    private final StudentRepository students;
    private final CmsItemRepository items;
    private final ObjectMapper json;
    private final PaymentGateway gateway;

    public PublicSiteController(SiteSettingRepository settings, ProgramRepository programs, BatchRepository batches,
                                StudentRepository students, CmsItemRepository items, ObjectMapper json,
                                PaymentGateway gateway) {
        this.gateway = gateway;
        this.settings = settings;
        this.programs = programs;
        this.batches = batches;
        this.students = students;
        this.items = items;
        this.json = json;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> site() throws Exception {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("settings", json.readTree(settings.findById("site").map(SiteSetting::getValue).orElse("{}")));

        List<Program> active = programs.findAllByOrderBySortOrderAscNameAsc().stream().filter(Program::isActive).toList();
        Set<String> activeIds = active.stream().map(Program::getId).collect(Collectors.toSet());
        out.put("programs", active.stream().map(p -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("style", p.getStyle().name().toLowerCase());
            m.put("name", p.getName());
            m.put("summary", p.getSummary());
            m.put("ages", p.getAges());
            m.put("levels", AdminProgramController.levels(json, p.getLevels()));
            m.put("imageUrl", p.getImageUrl());
            m.put("monthlyFee", p.getMonthlyFee());
            m.put("homeFee", p.getHomeFee());
            return m;
        }).toList());

        out.put("batches", batches.findAllByOrderByProgramIdAscIdAsc().stream()
                .filter(Batch::isActive).filter(b -> activeIds.contains(b.getProgramId()))
                .map(b -> {
                    long enrolled = students.countByBatchIdAndStatus(b.getId(), StudentStatus.ACTIVE);
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId());
                    m.put("programId", b.getProgramId());
                    m.put("days", b.getDays());
                    m.put("time", b.getTimeLabel());
                    m.put("group", b.getGroupLabel());
                    m.put("seatsLeft", Math.max(0, b.getCapacity() - enrolled));
                    return m;
                }).toList());

        Map<String, List<Map<String, Object>>> content = new LinkedHashMap<>();
        for (CmsItem i : items.findByActiveTrueOrderByKindAscSortOrderAscIdAsc()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", i.getId());
            m.put("style", i.getStyle() == null ? "both" : i.getStyle().name().toLowerCase());
            m.put("data", json.readTree(i.getData()));
            content.computeIfAbsent(i.getKind(), k -> new java.util.ArrayList<>()).add(m);
        }
        out.put("content", content);
        out.put("payments", Map.of("enabled", gateway.enabled()));

        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(30, TimeUnit.SECONDS).cachePublic()).body(out);
    }
}
