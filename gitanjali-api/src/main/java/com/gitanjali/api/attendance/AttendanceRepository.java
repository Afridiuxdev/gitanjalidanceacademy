package com.gitanjali.api.attendance;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByBatchIdAndClassDate(Long batchId, LocalDate classDate);

    List<Attendance> findTop30ByStudentIdOrderByClassDateDesc(Long studentId);

    @Query("select count(a) from Attendance a where a.studentId = :sid and a.classDate >= :from")
    long countMarked(@Param("sid") Long studentId, @Param("from") LocalDate from);

    @Query("select count(a) from Attendance a where a.studentId = :sid and a.classDate >= :from and a.present = true")
    long countPresent(@Param("sid") Long studentId, @Param("from") LocalDate from);
}
