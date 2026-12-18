-- Gitanjali Dance Academy: initial schema (Phase 2)
-- All timestamps are stored in UTC.

CREATE TABLE programs (
    id            VARCHAR(40)  NOT NULL PRIMARY KEY,         -- slug, e.g. 'bharatanatyam'
    style         ENUM('CLASSICAL','FREESTYLE') NOT NULL,
    name          VARCHAR(80)  NOT NULL,
    summary       TEXT         NOT NULL,
    ages          VARCHAR(60)  NOT NULL,
    monthly_fee   INT          NOT NULL,                      -- in rupees
    sort_order    INT          NOT NULL DEFAULT 0,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE batches (
    id            BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    program_id    VARCHAR(40)  NOT NULL,
    days          VARCHAR(40)  NOT NULL,                      -- e.g. 'Mon, Wed, Fri' or 'Mon to Fri'
    time_label    VARCHAR(40)  NOT NULL,                      -- e.g. '5:00 to 6:00 pm'
    group_label   VARCHAR(60)  NOT NULL,                      -- e.g. 'Kids 5 to 9'
    capacity      INT          NOT NULL DEFAULT 12,
    seats_left    INT          NOT NULL DEFAULT 12,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_batches_program FOREIGN KEY (program_id) REFERENCES programs (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE leads (
    id              BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    phone           CHAR(10)     NOT NULL,                    -- Indian mobile, digits only
    age_group       VARCHAR(40)  NOT NULL,
    program_id      VARCHAR(40)  NULL,
    batch_pref      VARCHAR(160) NULL,
    intent          ENUM('TRIAL','ADMISSION') NOT NULL,
    style           ENUM('CLASSICAL','FREESTYLE') NOT NULL,
    status          ENUM('NEW','CONTACTED','TRIAL_BOOKED','TRIAL_DONE','ENROLLED','LOST') NOT NULL DEFAULT 'NEW',
    source          VARCHAR(40)  NOT NULL DEFAULT 'website',
    page            VARCHAR(200) NULL,
    utm_source      VARCHAR(100) NULL,
    utm_medium      VARCHAR(100) NULL,
    utm_campaign    VARCHAR(100) NULL,
    follow_up_on    DATE         NULL,
    notes           TEXT         NULL,
    submit_count    INT          NOT NULL DEFAULT 1,          -- repeat submissions merged into this lead
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_leads_program FOREIGN KEY (program_id) REFERENCES programs (id),
    INDEX idx_leads_status_created (status, created_at),
    INDEX idx_leads_phone_created (phone, created_at),
    INDEX idx_leads_follow_up (follow_up_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Taps on WhatsApp / phone links. No personal data: just which channel, from which page.
CREATE TABLE contact_clicks (
    id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    channel     ENUM('WHATSAPP','PHONE') NOT NULL,
    style       ENUM('CLASSICAL','FREESTYLE') NULL,
    page        VARCHAR(200) NULL,
    created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_clicks_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Seed: placeholder programs and batches, matching gitanjali-web/src/content/site.ts
INSERT INTO programs (id, style, name, summary, ages, monthly_fee, sort_order) VALUES
('bharatanatyam', 'CLASSICAL', 'Bharatanatyam',
 'Adavus, hastas and abhinaya in the Pandanallur tradition, taught in small batches so every student is corrected by name.',
 'Ages 5 and up', 2000, 1),
('kathak', 'CLASSICAL', 'Kathak',
 'Tatkaar, chakkars and storytelling from the Lucknow gharana, with live tabla accompaniment once a month.',
 'Ages 6 and up', 2000, 2),
('hiphop', 'FREESTYLE', 'Hip-hop',
 'Grooves, foundations, freestyle and choreography. Build your own style, then battle with it.',
 'Ages 8 and up', 1800, 3),
('contemporary', 'FREESTYLE', 'Contemporary',
 'Floor work, release technique and musicality for dancers who want to move with feeling.',
 'Ages 10 and up', 1800, 4),
('bollywood', 'FREESTYLE', 'Bollywood',
 'Film choreography, expressions and stage presence. The class everyone leaves smiling from.',
 'All ages', 1500, 5),
('zumba', 'FREESTYLE', 'Zumba & dance fitness',
 'An hour of cardio that feels like a party. No dance experience needed.',
 'Adults', 1200, 6);

INSERT INTO batches (program_id, days, time_label, group_label, capacity, seats_left) VALUES
('bharatanatyam', 'Mon, Wed, Fri', '5:00 to 6:00 pm',      'Kids 5 to 9',       12, 4),
('bharatanatyam', 'Mon, Wed, Fri', '6:15 to 7:30 pm',      'Teens and adults',  12, 6),
('bharatanatyam', 'Sat, Sun',      '8:00 to 10:00 am',     'Weekend, all ages', 12, 2),
('kathak',        'Tue, Thu',      '5:00 to 6:15 pm',      'Kids 6 to 12',      12, 5),
('kathak',        'Tue, Thu, Sat', '6:30 to 7:45 pm',      'Teens and adults',  12, 3),
('hiphop',        'Mon, Wed',      '6:00 to 7:00 pm',      'Kids 8 to 13',      15, 5),
('hiphop',        'Tue, Thu',      '7:30 to 9:00 pm',      'Teens and adults',  15, 7),
('contemporary',  'Sat',           '4:00 to 6:00 pm',      'Ages 10 and up',    15, 6),
('bollywood',     'Fri, Sun',      '5:00 to 6:00 pm',      'Kids and teens',    20, 8),
('bollywood',     'Sat',           '11:00 am to 12:30 pm', 'Adults',            20, 9),
('zumba',         'Mon to Fri',    '7:00 to 8:00 am',      'Adults',            25, 10);
