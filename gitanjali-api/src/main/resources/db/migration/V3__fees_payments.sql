-- Phase 4: fees and Razorpay payments. Amounts are whole rupees (Razorpay itself works in paise).

-- Online admission payments made from the website, before the lead becomes a student.
ALTER TABLE leads
    ADD COLUMN paid_amount INT         NULL AFTER submit_count,
    ADD COLUMN paid_at     DATETIME(6) NULL AFTER paid_amount;

-- What a student owes: one row per monthly fee, admission fee or other charge.
CREATE TABLE fee_invoices (
    id            BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    student_id    BIGINT       NOT NULL,
    kind          ENUM('ADMISSION','MONTHLY','OTHER') NOT NULL,
    period        CHAR(7)      NULL,                 -- 'YYYY-MM' for MONTHLY
    description   VARCHAR(160) NOT NULL,
    amount        INT          NOT NULL,
    status        ENUM('DUE','PAID','WAIVED','CANCELLED') NOT NULL DEFAULT 'DUE',
    due_on        DATE         NOT NULL,
    paid_at       DATETIME(6)  NULL,
    paid_via      ENUM('RAZORPAY','CASH','UPI','BANK','OTHER') NULL,
    payment_ref   VARCHAR(80)  NULL,                 -- Razorpay payment id, UPI ref, receipt no.
    link_id       VARCHAR(40)  NULL,                 -- current Razorpay payment link
    link_url      VARCHAR(200) NULL,
    notes         TEXT         NULL,
    created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_inv_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    UNIQUE KEY uq_inv_student_period (student_id, kind, period),   -- one MONTHLY per student per month
    INDEX idx_inv_period_status (period, status),
    INDEX idx_inv_status_due (status, due_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Every Razorpay order (website admission) and payment link (fee invoice) we create.
CREATE TABLE payments (
    id                  BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
    purpose             ENUM('ADMISSION','INVOICE') NOT NULL,
    lead_id             BIGINT      NULL,
    invoice_id          BIGINT      NULL,
    amount              INT         NOT NULL,
    breakdown           JSON        NULL,           -- e.g. {"admissionFee":1000,"firstMonth":2000,"programId":"kathak"}
    status              ENUM('CREATED','PAID','FAILED','EXPIRED','CANCELLED') NOT NULL DEFAULT 'CREATED',
    razorpay_order_id   VARCHAR(40) NULL UNIQUE,
    razorpay_link_id    VARCHAR(40) NULL UNIQUE,
    razorpay_payment_id VARCHAR(40) NULL UNIQUE,
    paid_at             DATETIME(6) NULL,
    created_at          DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at          DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_pay_lead    FOREIGN KEY (lead_id)    REFERENCES leads (id) ON DELETE SET NULL,
    CONSTRAINT fk_pay_invoice FOREIGN KEY (invoice_id) REFERENCES fee_invoices (id) ON DELETE SET NULL,
    INDEX idx_pay_lead (lead_id, purpose, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
