-- Phase 3: admin login, students, attendance, website content (CMS)

-- Programs get a level list and a photo; seats left are now computed from enrolled students.
ALTER TABLE programs
    ADD COLUMN levels    JSON         NULL AFTER ages,
    ADD COLUMN image_url VARCHAR(300) NULL AFTER levels;

UPDATE programs SET levels = JSON_ARRAY('Foundation','Intermediate','Advanced','Arangetram preparation') WHERE id = 'bharatanatyam';
UPDATE programs SET levels = JSON_ARRAY('Prarambhik','Praveshika','Madhyama','Visharad') WHERE id = 'kathak';
UPDATE programs SET levels = JSON_ARRAY('Beginner','Intermediate','Crew') WHERE id = 'hiphop';
UPDATE programs SET levels = JSON_ARRAY('Beginner','Intermediate') WHERE id = 'contemporary';
UPDATE programs SET levels = JSON_ARRAY('Kids','Teens','Adults') WHERE id = 'bollywood';
UPDATE programs SET levels = JSON_ARRAY('Open level') WHERE id = 'zumba';

ALTER TABLE batches DROP COLUMN seats_left;

CREATE TABLE admin_users (
    id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username       VARCHAR(60)  NOT NULL UNIQUE,
    password_hash  VARCHAR(100) NOT NULL,
    last_login_at  DATETIME(6)  NULL,
    created_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE students (
    id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    phone          CHAR(10)     NOT NULL,
    guardian_name  VARCHAR(100) NULL,
    age_group      VARCHAR(40)  NULL,
    date_of_birth  DATE         NULL,
    program_id     VARCHAR(40)  NOT NULL,
    batch_id       BIGINT       NULL,
    joined_on      DATE         NOT NULL,
    status         ENUM('ACTIVE','PAUSED','LEFT') NOT NULL DEFAULT 'ACTIVE',
    monthly_fee    INT          NULL,          -- override; NULL means the program's fee
    notes          TEXT         NULL,
    lead_id        BIGINT       NULL,
    created_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_students_program FOREIGN KEY (program_id) REFERENCES programs (id),
    CONSTRAINT fk_students_batch   FOREIGN KEY (batch_id)   REFERENCES batches (id),
    CONSTRAINT fk_students_lead    FOREIGN KEY (lead_id)    REFERENCES leads (id),
    INDEX idx_students_status (status),
    INDEX idx_students_batch (batch_id, status),
    INDEX idx_students_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE attendance (
    id          BIGINT   NOT NULL AUTO_INCREMENT PRIMARY KEY,
    batch_id    BIGINT   NOT NULL,
    student_id  BIGINT   NOT NULL,
    class_date  DATE     NOT NULL,
    present     BOOLEAN  NOT NULL,
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_att_batch   FOREIGN KEY (batch_id)   REFERENCES batches (id),
    CONSTRAINT fk_att_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    UNIQUE KEY uq_att (student_id, batch_id, class_date),
    INDEX idx_att_batch_date (batch_id, class_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Simple website content lists. `data` holds the fields for that kind:
--   teacher:     { name, role, bio, photo }
--   testimonial: { quote, name, detail }
--   faq:         { q, a }                 (style NULL = shown on both pages)
--   event:       { name, when, detail }
--   gallery:     { image, caption }
CREATE TABLE cms_items (
    id          BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
    kind        VARCHAR(30) NOT NULL,
    style       ENUM('CLASSICAL','FREESTYLE') NULL,
    sort_order  INT         NOT NULL DEFAULT 0,
    active      BOOLEAN     NOT NULL DEFAULT TRUE,
    data        JSON        NOT NULL,
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_cms_kind (kind, active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE site_settings (
    setting_key  VARCHAR(50) NOT NULL PRIMARY KEY,
    value        JSON        NOT NULL,
    updated_at   DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Seed: placeholder content, matching gitanjali-web/src/content/site.ts
INSERT INTO site_settings (setting_key, value) VALUES ('site', JSON_OBJECT(
    'phoneDisplay', '+91 90000 00000',
    'whatsappNumber', '919000000000',
    'email', 'hello@gitanjalidance.example',
    'address', '12 Example Road, Your City 400001',
    'mapUrl', 'https://maps.google.com/?q=Gitanjali+Dance+Academy',
    'hours', 'Mon to Sat, 7 am to 9 pm',
    'instagram', 'https://instagram.com/',
    'youtube', 'https://youtube.com/',
    'admissionFee', 1000,
    'offerActive', FALSE,
    'offerText', '',
    'classicalHeroImage', '',
    'freestyleHeroImage', '',
    'classicalStats', JSON_ARRAY(
        JSON_OBJECT('value','18','label','years of teaching'),
        JSON_OBJECT('value','40+','label','arangetrams presented'),
        JSON_OBJECT('value','600+','label','students trained')),
    'freestyleStats', JSON_ARRAY(
        JSON_OBJECT('value','12','label','batches a week'),
        JSON_OBJECT('value','300+','label','dancers in the crew'),
        JSON_OBJECT('value','5','label','styles under one roof'))
));

INSERT INTO cms_items (kind, style, sort_order, data) VALUES
('teacher', 'CLASSICAL', 1, JSON_OBJECT('name','Guru Name Here','role','Founder and Bharatanatyam guru','photo','',
  'bio','Trained for over two decades under senior gurus and has presented more than forty arangetrams. Replace with the real bio from the admin panel.')),
('teacher', 'CLASSICAL', 2, JSON_OBJECT('name','Kathak Teacher','role','Kathak faculty, Lucknow gharana','photo','',
  'bio','Visharad in Kathak with a decade of stage work across festivals. Replace with the real bio.')),
('teacher', 'FREESTYLE', 1, JSON_OBJECT('name','Crew Lead','role','Hip-hop and choreography','photo','',
  'bio','Battle dancer and choreographer for college fests and music videos. Replace with the real bio.')),
('teacher', 'FREESTYLE', 2, JSON_OBJECT('name','Fitness Coach','role','Zumba and Bollywood','photo','',
  'bio','Licensed Zumba instructor who has run morning batches for six years. Replace with the real bio.')),

('testimonial', 'CLASSICAL', 1, JSON_OBJECT('name','Parent name','detail','Mother of a Bharatanatyam student',
  'quote','My daughter was shy on stage. After two years here she performed her first solo at the annual day without looking at the wings once.')),
('testimonial', 'CLASSICAL', 2, JSON_OBJECT('name','Student name','detail','Kathak student, age 16',
  'quote','They prepared me properly for my Praveshika exam. Every Saturday we did a full mock with tabla. I passed with distinction.')),
('testimonial', 'FREESTYLE', 1, JSON_OBJECT('name','Student name','detail','Hip-hop crew member',
  'quote','Came for one trial class, stayed for three years. The crew is family now.')),
('testimonial', 'FREESTYLE', 2, JSON_OBJECT('name','Member name','detail','Zumba member',
  'quote','The 7 am Zumba batch is the best part of my day. I have lost 6 kg and never missed a Monday.')),

('faq', NULL, 1, JSON_OBJECT('q','Is the trial class really free?',
  'a','Yes. Pick a batch, come for one full class, and decide afterwards. There is no payment and no obligation.')),
('faq', 'CLASSICAL', 2, JSON_OBJECT('q','What should my child wear for the first classical class?',
  'a','A comfortable salwar kameez or practice saree for older students, and a cotton kurta with leggings for children. No ghungroos needed yet.')),
('faq', 'CLASSICAL', 3, JSON_OBJECT('q','Do you prepare students for exams?',
  'a','Yes. We prepare students for recognised Bharatanatyam and Kathak grade exams, with mock exams before every session.')),
('faq', 'CLASSICAL', 4, JSON_OBJECT('q','When can a student do an arangetram?',
  'a','Usually after six to eight years of regular training. The guru decides with the family once the student is ready.')),
('faq', 'FREESTYLE', 5, JSON_OBJECT('q','I have never danced. Can I join?',
  'a','Yes. Every style has a beginner batch, and most of our adult members started with zero experience.')),
('faq', 'FREESTYLE', 6, JSON_OBJECT('q','What do I wear?',
  'a','Loose clothes you can move in and clean indoor sneakers. Bring a water bottle.')),
('faq', NULL, 7, JSON_OBJECT('q','How do I pay fees?',
  'a','Online by UPI, card or netbanking, or at the studio. You get a receipt on WhatsApp either way.')),

('event', 'FREESTYLE', 1, JSON_OBJECT('name','Summer showcase','when','Every May','detail','Every batch performs on a real stage with lights and sound.')),
('event', 'FREESTYLE', 2, JSON_OBJECT('name','Monthly cypher','when','Last Saturday','detail','Open freestyle circle for students. Bring your friends.')),
('event', 'FREESTYLE', 3, JSON_OBJECT('name','Inter-college battles','when','Through the year','detail','Our crew trains for and competes in city battles.'));
