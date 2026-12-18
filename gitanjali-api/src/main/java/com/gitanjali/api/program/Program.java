package com.gitanjali.api.program;

import com.gitanjali.api.common.ClassMode;
import com.gitanjali.api.common.Style;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

/** A dance program (Bharatanatyam, Hip-hop, ...). Edited from the admin "Programs" screen. */
@Entity
@Table(name = "programs")
public class Program {

    @Id
    @Column(length = 40)
    private String id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Style style;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, columnDefinition = "text")
    private String summary;

    @Column(nullable = false, length = 60)
    private String ages;

    /** JSON array of level names, e.g. ["Beginner","Intermediate"]. */
    @Column(columnDefinition = "json")
    private String levels;

    @Column(name = "image_url", length = 300)
    private String imageUrl;

    @Column(name = "monthly_fee", nullable = false)
    private int monthlyFee;

    /** Monthly fee when Geeta teaches at the student's home. NULL: this class is online only. */
    @Column(name = "home_fee")
    private Integer homeFee;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() { createdAt = updatedAt = Instant.now(); }

    @PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Style getStyle() { return style; }
    public void setStyle(Style style) { this.style = style; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getAges() { return ages; }
    public void setAges(String ages) { this.ages = ages; }
    public String getLevels() { return levels; }
    public void setLevels(String levels) { this.levels = levels; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public int getMonthlyFee() { return monthlyFee; }
    public void setMonthlyFee(int monthlyFee) { this.monthlyFee = monthlyFee; }
    public Integer getHomeFee() { return homeFee; }
    public void setHomeFee(Integer homeFee) { this.homeFee = homeFee; }

    /** The standard monthly fee for this class taught at home or online (monthlyFee is the online fee). */
    public int feeFor(ClassMode mode) {
        return mode == ClassMode.HOME && homeFee != null ? homeFee : monthlyFee;
    }

    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
