package com.gitanjali.api.fee;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FeeInvoiceRepository extends JpaRepository<FeeInvoice, Long> {

    boolean existsByStudentIdAndKindAndPeriod(Long studentId, InvoiceKind kind, String period);

    List<FeeInvoice> findByStudentIdOrderByDueOnDescIdDesc(Long studentId);

    Optional<FeeInvoice> findByLinkId(String linkId);

    @Query("""
            select i from FeeInvoice i
            where i.dueOn between :from and :to
              and (:status is null or i.status = :status)
              and (:studentId is null or i.studentId = :studentId)
            order by i.dueOn asc, i.id asc
            """)
    List<FeeInvoice> search(@Param("from") LocalDate from, @Param("to") LocalDate to,
                            @Param("status") InvoiceStatus status, @Param("studentId") Long studentId);
}
