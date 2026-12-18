-- Geeta's mobile number, for calls and WhatsApp. Only replaces the original placeholders,
-- so a number already changed in Admin › Settings is kept.
UPDATE site_settings
SET value = JSON_SET(value, '$.phoneDisplay', '+91 98405 44383')
WHERE setting_key = 'site'
  AND JSON_UNQUOTE(JSON_EXTRACT(value, '$.phoneDisplay')) = '+91 90000 00000';

UPDATE site_settings
SET value = JSON_SET(value, '$.whatsappNumber', '919840544383')
WHERE setting_key = 'site'
  AND JSON_UNQUOTE(JSON_EXTRACT(value, '$.whatsappNumber')) = '919000000000';
