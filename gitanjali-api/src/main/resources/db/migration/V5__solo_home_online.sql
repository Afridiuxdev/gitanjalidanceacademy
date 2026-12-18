-- Gitanjali is Geeta alone, with no studio: she teaches children at home across Chennai,
-- and everyone else on video call. She also choreographs weddings, events, schools and colleges.
-- Content rewrites only touch rows still holding the original placeholder text.

-- Classes: one fee for online (monthly_fee), one for home visits (home_fee; NULL = online only).
ALTER TABLE programs ADD COLUMN home_fee INT NULL AFTER monthly_fee;
UPDATE programs SET home_fee = monthly_fee + 1000
WHERE id IN ('bharatanatyam','kathak','hiphop','contemporary','bollywood') AND home_fee IS NULL;

UPDATE programs SET summary = 'Adavus, hastas and abhinaya in the Pandanallur tradition, taught one student or one small group at a time, so every mistake is corrected by name.'
WHERE id = 'bharatanatyam' AND summary LIKE 'Adavus, hastas and abhinaya in the Pandanallur tradition, taught in small batches%';
UPDATE programs SET summary = 'Tatkaar, chakkars and storytelling from the Lucknow gharana, counted out bol by bol until the footwork is clean.'
WHERE id = 'kathak' AND summary LIKE '%live tabla accompaniment once a month.';
UPDATE programs SET levels = JSON_ARRAY('Beginner','Intermediate','Advanced')
WHERE id = 'hiphop' AND JSON_CONTAINS(levels, '"Crew"');
UPDATE programs SET summary = 'Forty-five minutes of cardio that feels like a party, live on video call from your living room. No dance experience needed.'
WHERE id = 'zumba' AND summary = 'An hour of cardio that feels like a party. No dance experience needed.';

-- Enquiries: home or online, and choreography requests with their event details.
ALTER TABLE leads
    MODIFY intent ENUM('TRIAL','ADMISSION','CHOREOGRAPHY') NOT NULL,
    MODIFY style ENUM('CLASSICAL','FREESTYLE') NULL,
    ADD COLUMN mode        ENUM('HOME','ONLINE') NULL AFTER style,
    ADD COLUMN event_type  VARCHAR(40)  NULL AFTER mode,
    ADD COLUMN event_date  DATE         NULL AFTER event_type,
    ADD COLUMN group_size  VARCHAR(40)  NULL AFTER event_date,
    ADD COLUMN event_place VARCHAR(120) NULL AFTER group_size;

-- Students: where the classes happen decides the default fee.
ALTER TABLE students ADD COLUMN mode ENUM('HOME','ONLINE') NOT NULL DEFAULT 'ONLINE' AFTER program_id;

-- Geeta is the only teacher; her profile is part of the site itself.
UPDATE cms_items SET active = FALSE WHERE kind = 'teacher';

-- Events that assumed a studio and a crew.
UPDATE cms_items SET active = FALSE
WHERE kind = 'event' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.name')) IN ('Summer showcase','Monthly cypher','Inter-college battles');

-- Reviews and FAQs that mentioned the studio, batches or the crew.
UPDATE cms_items SET data = JSON_SET(data, '$.quote',
  'Geeta prepared me for my Praveshika exam over video calls, with a full mock every Saturday. I passed with distinction.')
WHERE kind = 'testimonial' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.quote')) LIKE 'They prepared me properly for my Praveshika exam%';
UPDATE cms_items SET data = JSON_SET(data, '$.quote',
  'Geeta comes home twice a week and my son now choreographs his own routines for every family function.',
  '$.detail', 'Parent of a hip-hop student, age 10')
WHERE kind = 'testimonial' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.quote')) = 'Came for one trial class, stayed for three years. The crew is family now.';
UPDATE cms_items SET data = JSON_SET(data, '$.quote',
  'Morning Zumba on video call is the best part of my day. I have lost 6 kg without leaving the house.')
WHERE kind = 'testimonial' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.quote')) LIKE 'The 7 am Zumba batch%';

UPDATE cms_items SET data = JSON_SET(data, '$.a',
  'Yes. Geeta takes one full class at your home or on video call, and you decide afterwards. There is no payment and no obligation.')
WHERE kind = 'faq' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.a')) LIKE 'Yes. Pick a batch, come for one full class%';
UPDATE cms_items SET data = JSON_SET(data, '$.a',
  'Usually after six to eight years of regular training. Geeta decides with the family once the student is ready.')
WHERE kind = 'faq' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.a')) LIKE '%The guru decides with the family%';
UPDATE cms_items SET data = JSON_SET(data, '$.a',
  'Yes. Every style starts from the basics, and most adults who join online started with zero experience.')
WHERE kind = 'faq' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.a')) LIKE 'Yes. Every style has a beginner batch%';
UPDATE cms_items SET data = JSON_SET(data, '$.a',
  'Online by UPI, card or netbanking, or by UPI to Geeta directly. You get a receipt on WhatsApp either way.')
WHERE kind = 'faq' AND JSON_UNQUOTE(JSON_EXTRACT(data, '$.a')) LIKE '%or at the studio.%';

INSERT INTO cms_items (kind, style, sort_order, data) VALUES
('faq', NULL, 8, JSON_OBJECT('q','Do you come to our home?',
  'a','For children, yes. Geeta visits homes across Chennai. Siblings or neighbours can share the class. Adults and students outside Chennai learn on video call.')),
('faq', NULL, 9, JSON_OBJECT('q','How do online classes work?',
  'a','A live video call on Google Meet or WhatsApp at a fixed time each week. Keep a clear patch of floor and the phone or laptop where Geeta can see your feet.')),
('faq', NULL, 10, JSON_OBJECT('q','Do you choreograph weddings and events?',
  'a','Yes. Sangeet and wedding dances, school annual days, college fests and corporate events. Send the date and group size and Geeta will reply with a plan and a price.'));

-- Site settings: service area replaces the studio address; stats that described a studio.
UPDATE site_settings SET value = JSON_SET(value, '$.city', 'Chennai')
WHERE setting_key = 'site' AND JSON_EXTRACT(value, '$.city') IS NULL;
UPDATE site_settings SET value = JSON_SET(value, '$.homeAreas', '')
WHERE setting_key = 'site' AND JSON_EXTRACT(value, '$.homeAreas') IS NULL;
UPDATE site_settings SET value = JSON_SET(value, '$.classicalStats', JSON_ARRAY(
        JSON_OBJECT('value','Degree','label','in Bharatanatyam, University of Madras'),
        JSON_OBJECT('value','Home','label','classes for children across Chennai'),
        JSON_OBJECT('value','Live','label','video-call classes for every age')))
WHERE setting_key = 'site' AND JSON_UNQUOTE(JSON_EXTRACT(value, '$.classicalStats[1].label')) = 'arangetrams presented';
UPDATE site_settings SET value = JSON_SET(value, '$.freestyleStats', JSON_ARRAY(
        JSON_OBJECT('value','6','label','styles, one teacher'),
        JSON_OBJECT('value','Home','label','classes for kids across Chennai'),
        JSON_OBJECT('value','Live','label','video-call classes for every age')))
WHERE setting_key = 'site' AND JSON_UNQUOTE(JSON_EXTRACT(value, '$.freestyleStats[1].label')) = 'dancers in the crew';
