package com.gitanjali.api.batch;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BatchRepository extends JpaRepository<Batch, Long> {
    List<Batch> findAllByOrderByProgramIdAscIdAsc();
}
