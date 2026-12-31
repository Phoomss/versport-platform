#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups/postgres}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_FILE="${BACKUP_DIR}/versport_${TIMESTAMP}.dump"

if ! command -v pg_dump >/dev/null 2>&1; then
  echo "ERROR: pg_dump is required (install postgresql-client)." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"

echo "==> Creating PostgreSQL backup: ${BACKUP_FILE}"
if [[ -n "${DATABASE_MIGRATION_URL:-}" ]]; then
  pg_dump --format=custom --no-owner --no-privileges --file="$BACKUP_FILE" "$DATABASE_MIGRATION_URL"
elif [[ -n "${PGHOST:-}" && -n "${PGDATABASE:-}" && -n "${PGUSER:-}" ]]; then
  pg_dump --format=custom --no-owner --no-privileges --file="$BACKUP_FILE"
else
  echo "ERROR: Set DATABASE_MIGRATION_URL or PGHOST/PGDATABASE/PGUSER before running." >&2
  exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$BACKUP_FILE" > "${BACKUP_FILE}.sha256"
elif command -v shasum >/dev/null 2>&1; then
  shasum -a 256 "$BACKUP_FILE" > "${BACKUP_FILE}.sha256"
fi

echo "==> Pruning backups older than ${RETENTION_DAYS} days in ${BACKUP_DIR}"
find "$BACKUP_DIR" -type f \( -name 'versport_*.dump' -o -name 'versport_*.dump.sha256' \) \
  -mtime "+${RETENTION_DAYS}" -delete

echo "Backup completed: ${BACKUP_FILE}"
