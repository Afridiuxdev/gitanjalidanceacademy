package com.gitanjali.api.dashboard;

import com.gitanjali.api.batch.Batch;
import com.gitanjali.api.batch.BatchRepository;
import com.gitanjali.api.batch.Days;
import com.gitanjali.api.common.AppClock;
import com.gitanjali.api.program.Program;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.StudentRepository;
import com.gitanjali.api.student.StudentStatus;
import java.sql.Timestamp;
import java.sql.Date;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
public class DashboardController {

    private final JdbcTemplate jdbc;
    private final AppClock clock;
    private final BatchRepository batches;
    private final ProgramRepository programs;
    private final StudentRepository students;

    public DashboardController(JdbcTemplate jdbc, AppClock clock, BatchRepository batches,
                               ProgramRepository programs, StudentRepository students) {
        this.jdbc = jdbc;
        this.clock = clock;
        this.batches = batches;
        this.programs = programs;
        this.students = students;
    }

    @GetMapping
    public Map<String, Object> get() {
        LocalDate today = clock.today();
        Timestamp since7 = Timestamp.from(today.minusDays(6).atStartOfDay(clock.zone()).toInstant());
        Timestamp since30 = Timestamp.from(today.minusDays(29).atStartOfDay(clock.zone()).toInstant());

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("today", today);
        out.put("newLeads7d", count("select count(*) from leads where created_at >= ?", since7));
        out.put("newLeadsUnhandled", count("select count(*) from leads where status = 'NEW'"));

        Map<String, Long> byStatus = new LinkedHashMap<>();
        jdbc.query("select status, count(*) c from leads group by status",
                rs -> { byStatus.put(rs.getString("status"), rs.getLong("c")); });
        out.put("leadsByStatus", byStatus);

        long leads30 = count("select count(*) from leads where created_at >= ?", since30);
        long enrolled30 = count("select count(*) from leads where created_at >= ? and status = 'ENROLLED'", since30);
        out.put("conversion30d", Map.of("leads", leads30, "enrolled", enrolled30));

        out.put("whatsappClicks7d", count("select count(*) from contact_clicks where channel = 'WHATSAPP' and created_at >= ?", since7));
        out.put("phoneClicks7d", count("select count(*) from contact_clicks where channel = 'PHONE' and created_at >= ?", since7));
        out.put("activeStudents", students.countByStatus(StudentStatus.ACTIVE));

        out.put("leadsBySource30d", jdbc.queryForList(
                "select coalesce(utm_source, source) src, count(*) c from leads where created_at >= ? group by src order by c desc limit 6",
                since30));

        out.put("followUpsDue", jdbc.queryForList("""
                select l.id, l.name, l.phone, l.status, l.follow_up_on followUpOn, p.name programName
                from leads l left join programs p on p.id = l.program_id
                where l.follow_up_on <= ? and l.status not in ('ENROLLED','LOST')
                order by l.follow_up_on asc limit 20""", Date.valueOf(today)));

        out.put("recentLeads", jdbc.queryForList("""
                select l.id, l.name, l.phone, l.status, l.intent, l.style, l.created_at createdAt, p.name programName
                from leads l left join programs p on p.id = l.program_id
                order by l.created_at desc limit 6"""));

        Map<String, String> names = programs.findAll().stream().collect(Collectors.toMap(Program::getId, Program::getName));
        List<Map<String, Object>> todays = batches.findAllByOrderByProgramIdAscIdAsc().stream()
                .filter(Batch::isActive)
                .filter(b -> Days.parse(b.getDays()).contains(today.getDayOfWeek()))
                .map(b -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId());
                    m.put("programName", names.getOrDefault(b.getProgramId(), b.getProgramId()));
                    m.put("timeLabel", b.getTimeLabel());
                    m.put("groupLabel", b.getGroupLabel());
                    m.put("enrolled", students.countByBatchIdAndStatus(b.getId(), StudentStatus.ACTIVE));
                    return m;
                }).toList();
        out.put("todaysBatches", todays);

        LocalDate monthStart = today.withDayOfMonth(1);
        Timestamp monthStartTs = Timestamp.from(monthStart.atStartOfDay(clock.zone()).toInstant());
        Map<String, Object> fees = new LinkedHashMap<>();
        fees.put("collectedThisMonth", count("select coalesce(sum(amount),0) from fee_invoices where status = 'PAID' and paid_at >= ?", monthStartTs));
        fees.put("dueThisMonth", count("select coalesce(sum(amount),0) from fee_invoices where status = 'DUE' and due_on between ? and ?",
                Date.valueOf(monthStart), Date.valueOf(today.withDayOfMonth(today.lengthOfMonth()))));
        fees.put("overdueAmount", count("select coalesce(sum(amount),0) from fee_invoices where status = 'DUE' and due_on < ?", Date.valueOf(today)));
        fees.put("overdueStudents", count("select count(distinct student_id) from fee_invoices where status = 'DUE' and due_on < ?", Date.valueOf(today)));
        fees.put("monthGenerated", count("select count(*) from fee_invoices where kind = 'MONTHLY' and period = ?", monthStart.toString().substring(0, 7)) > 0);
        fees.put("onlineAdmissions30d", count("select count(*) from payments where purpose = 'ADMISSION' and status = 'PAID' and paid_at >= ?", since30));
        out.put("fees", fees);
        return out;
    }

    private long count(String sql, Object... args) {
        Long n = jdbc.queryForObject(sql, Long.class, args);
        return n == null ? 0 : n;
    }
}
