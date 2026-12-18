package com.gitanjali.api.cms;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CmsItemRepository extends JpaRepository<CmsItem, Long> {
    List<CmsItem> findByKindOrderBySortOrderAscIdAsc(String kind);

    List<CmsItem> findByActiveTrueOrderByKindAscSortOrderAscIdAsc();
}
