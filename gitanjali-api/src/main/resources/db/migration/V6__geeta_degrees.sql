-- Update only the original qualification, preserving edits made in the CMS.
UPDATE site_settings
SET value = JSON_SET(value, '$.classicalStats[0].value', 'BA & MA')
WHERE setting_key = 'site'
  AND JSON_UNQUOTE(JSON_EXTRACT(value, '$.classicalStats[0].value')) = 'Degree'
  AND JSON_UNQUOTE(JSON_EXTRACT(value, '$.classicalStats[0].label')) = 'in Bharatanatyam, University of Madras';
