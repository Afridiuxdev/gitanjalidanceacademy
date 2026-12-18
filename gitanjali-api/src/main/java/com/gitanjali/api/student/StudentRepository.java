package com.gitanjali.api.student;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends JpaRepository<Student, Long> {

    @Query("""
            select s from Student s
            where (:status is null or s.status = :status)
              and (:programId is null or s.programId = :programId)
              and (:batchId is null or s.batchId = :batchId)
              and (:q is null or lower(s.name) like lower(concat('%', :q, '%'))
                              or s.phone like concat('%', :q, '%')
                              or lower(s.guardianName) like lower(concat('%', :q, '%')))
            order by s.name asc
            """)
    Page<Student> search(@Param("status") StudentStatus status, @Param("programId") String programId,
                         @Param("batchId") Long batchId, @Param("q") String q, Pageable pageable);

    List<Student> findByBatchIdAndStatusOrderByNameAsc(Long batchId, StudentStatus status);

    long countByBatchIdAndStatus(Long batchId, StudentStatus status);

    long countByStatus(StudentStatus status);

    boolean existsByBatchId(Long batchId);

    boolean existsByProgramId(String programId);
}
