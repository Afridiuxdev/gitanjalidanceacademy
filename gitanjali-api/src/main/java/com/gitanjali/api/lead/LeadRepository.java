package com.gitanjali.api.lead;

import com.gitanjali.api.common.Style;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeadRepository extends JpaRepository<Lead, Long> {

    Optional<Lead> findFirstByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(String phone, Instant after);

    @Query("""
            select l from Lead l
            where (:status is null or l.status = :status)
              and (:style is null or l.style = :style)
              and (:intent is null or l.intent = :intent)
              and (:q is null or lower(l.name) like lower(concat('%', :q, '%')) or l.phone like concat('%', :q, '%'))
            order by l.createdAt desc
            """)
    Page<Lead> search(@Param("status") LeadStatus status, @Param("style") Style style, @Param("intent") LeadIntent intent,
                      @Param("q") String q, Pageable pageable);
}
