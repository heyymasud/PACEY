#!/usr/bin/env bash
# Backup harian terenkripsi (NFR-REL-04, arsitektur § 9.3). BELUM DIPASANG: menunggu persetujuan pemilik (R1-01).
# Dijalankan cron user `deploy` di /opt/coach; pemasangan dan pemulihan: docker/staging-setup.md.
set -euo pipefail
umask 077
cd "${COACH_DIR:-/opt/coach}"
: "${AGE_RECIPIENT:?kunci publik age}" "${RCLONE_TARGET:?tujuan rclone, mis. luar:pacey-backup}"
file="backups/coach-$(date -u +%Y%m%dT%H%M%SZ).dump.age"
mkdir -p backups
trap 'rm -f "$file.partial"' EXIT
docker compose exec -T db sh -c 'pg_dump -Fc -U "$POSTGRES_USER" "$POSTGRES_DB"' | age -r "$AGE_RECIPIENT" > "$file.partial"
mv "$file.partial" "$file" # hanya dump yang selesai yang mendapat nama akhir
rclone copy "$file" "$RCLONE_TARGET"
# 7 hari, juga di luar VPS: akun yang dihapus tidak boleh bertahan di backup lebih lama (kebijakan privasi: 30 hari).
find backups -name 'coach-*.dump.age' -mtime +6 -delete
# Tanpa Sampah: Google Drive menahan berkas terhapus 30 hari lagi, melewati batas 30 hari itu.
rclone delete --drive-use-trash=false --min-age 7d --include 'coach-*.dump.age' "$RCLONE_TARGET"
