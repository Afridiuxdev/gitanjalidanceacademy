-- The academy's real Instagram profile. Only replaces the placeholder, so a link
-- already changed in Admin > Settings is left alone.
UPDATE site_settings
SET value = JSON_SET(value, '$.instagram', 'https://www.instagram.com/gitanjaliofficial_/')
WHERE setting_key = 'site'
  AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(value, '$.instagram')), '') IN ('', 'https://instagram.com/');
