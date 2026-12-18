package com.gitanjali.api.attendance;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "attendance")
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "batch_id", nullable = false)
    private Long batchId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "class_date", nullable = false)
    private LocalDate classDate;

    @Column(nullable = false)
    private boolean present;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() { createdAt = updatedAt = Instant.now(); }

    @PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }

    protected Attendance() {}

    public Attendance(Long batchId, Long studentId, LocalDate classDate, boolean present) {
        this.batchId = batchId;
        this.studentId = studentId;
        this.classDate = classDate;
        this.present = present;
    }

    public Long getBatchId() { return batchId; }
    public Long getStudentId() { return studentId; }
    public LocalDate getClassDate() { return classDate; }
    public boolean isPresent() { return present; }
    public void setPresent(boolean present) { this.present = present; }
}
