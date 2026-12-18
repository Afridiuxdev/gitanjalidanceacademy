#!/bin/sh
# Daily backup of the database and uploaded photos, keeping 14 days.
# Add to the server's crontab (crontab -e):
#   30 2 * * * /path/to/deploy/backup.sh >> /var/log/gitanjali-backup.log 2>&1
# Copy the backups folder off the server too (another machine or cloud storage).
set -eu
cd "$(dirname "$0")"
mkdir -p backups
stamp=$(date +%Y-%m-%d_%H%M)
docker compose exec -T db sh -c 'exec mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines gitanjali' \
  | gzip > "backups/db_$stamp.sql.gz"
docker compose run --rm --no-deps -T --user root -v "$(pwd)/backups:/backup" --entrypoint sh api \
  -c "tar czf /backup/uploads_$stamp.tar.gz -C /app uploads"
find backups -type f -mtime +14 -delete
echo "Backup done: $stamp"
