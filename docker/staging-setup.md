# Staging dan backup (R1-01) — langkah pemilik, belum dijalankan

Semua perubahan di VPS menunggu persetujuan pemilik. VPS dipakai bersama livechat: jangan menyentuh container, nginx, atau port miliknya.

## A. Backup (dikerjakan dulu)

Rancangan: setiap hari 01.00 WIB, `docker/backup.sh` membuat `pg_dump`, mengenkripsinya dengan `age`, menyimpan 7 hari di VPS, dan menyalinnya ke luar VPS.

Keputusan pemilik 2026-12-25: salinan di luar VPS disimpan di **Google Drive** (`rclone`, dengan nama remote `luar`; pilih izin `drive.file` supaya rclone hanya melihat berkas buatannya sendiri).

1. Di **laptop**: `age-keygen -o pacey-backup.key`. Simpan berkas itu di pengelola kata sandi, bukan di VPS atau repo. Tanpa kunci ini backup tidak bisa dibuka. Baris `public key: age1…` boleh disalin ke VPS.
2. Di VPS: `apt install -y age rclone`, lalu masuk dari laptop dengan `ssh -L 53682:localhost:53682 deploy@pacey.web.id` dan jalankan `rclone config` (pemilik sendiri yang login). `client_id` bawaan rclone dihentikan Google selama 2026 ([rclone](https://rclone.org/drive/)), jadi buat OAuth client sendiri di Google Cloud (jenis Desktop app, Drive API aktif, status aplikasi In production) dan isikan saat ditanya.
3. Salin `docker/backup.sh` ke `/opt/coach/backup.sh`, `chmod 700`.
4. Coba sekali: `AGE_RECIPIENT=age1… RCLONE_TARGET=luar:pacey-backup /opt/coach/backup.sh`. Harus ada satu berkas di `/opt/coach/backups` dan di penyimpanan luar.
5. `crontab -e` sebagai `deploy` (VPS memakai UTC, 18.00 UTC = 01.00 WIB):
   ```
   0 18 * * * AGE_RECIPIENT=age1… RCLONE_TARGET=luar:pacey-backup /opt/coach/backup.sh >> /opt/coach/backup.log 2>&1
   ```
6. **Uji pemulihan** (wajib sekali sebelum teman diundang), di laptop dengan database kosong yang role-nya sudah dibuat (`docker compose up -d db`):
   ```bash
   age -d -i pacey-backup.key coach-….dump.age > coach.dump
   docker compose exec -T db createdb -U postgres pulih
   docker compose exec -T db pg_restore -U postgres -d pulih --exit-on-error < coach.dump
   docker compose exec -T db psql -U postgres pulih -c 'select count(*) from athlete'
   ```
   Lulus bila `pg_restore` selesai tanpa galat dan jumlahnya sama dengan produksi. Hapus `coach.dump` dan database `pulih` sesudahnya.
7. `/opt/coach/.env` tidak ikut dibackup. Salin `APP_ENCRYPTION_KEY` dan `BETTER_AUTH_SECRET` ke pengelola kata sandi: tanpa `APP_ENCRYPTION_KEY` token intervals.icu di backup tidak terbaca dan semua orang harus menghubungkan ulang.

## B. Staging

Rancangan: folder dan compose project kedua di VPS yang sama, dengan database, kata sandi, dan domain sendiri. **Data produksi tidak pernah disalin ke staging.**

| Hal | Produksi | Staging |
|---|---|---|
| Folder / project | `/opt/coach` | `/opt/coach-staging`, `COMPOSE_PROJECT_NAME=pacey-staging` |
| Domain | `pacey.web.id` | `staging.pacey.web.id` |
| Port web | 3100 | `WEB_PORT=3110` |
| Image | `latest` | `IMAGE_TAG=staging` |
| AI | 9Router | tidak dijalankan; program memakai kalimat bawaan |

**Memori:** RAM VPS 3,8 GB dibagi dengan livechat. Keputusan pemilik 2026-12-25: staging menyala hanya saat dipakai menguji dan langsung dimatikan sesudahnya (`docker compose stop`), tanpa 9Router. Sebelum menyalakannya cek `free -m`: kolom `available` minimal 1.500 MB. Kurang dari itu, jangan dinyalakan.

1. DNS: record `A staging → IP VPS`.
2. `/opt/coach-staging` (owner `deploy`): salin `docker/compose.yml`, `docker/db-init/`, dan `db/migrations/`.
3. `.env` baru (`chmod 600`) dengan variabel yang sama seperti `docker/vps-setup.md` langkah 7, **semua kata sandi dan kunci dibuat baru**, ditambah `COMPOSE_PROJECT_NAME=pacey-staging`, `WEB_PORT=3110`, `IMAGE_TAG=staging`, `BETTER_AUTH_URL=https://staging.pacey.web.id`. `INTERVALS_CLIENT_ID` dikosongkan: admin staging terhubung dengan API key.
4. Image dari `feat/r1` (setelah digabung: `dev`), di laptop: `docker build -t ghcr.io/heyymasud/pacey:staging .`, lalu kirim tanpa registry: `docker save ghcr.io/heyymasud/pacey:staging | gzip | ssh deploy@pacey.web.id docker load`.
5. `docker compose up -d db web worker` (tanpa `9router`).
6. nginx: salin `nginx-pacey.conf` menjadi `pacey-staging`, ganti `server_name` dan port 3110, tambahkan `auth_basic` supaya tidak terbuka untuk umum, `nginx -t && systemctl reload nginx`, lalu `certbot --nginx -d staging.pacey.web.id`.
7. Buat admin staging dengan `scripts/create-owner.ts`, lalu jalankan alur undangan sampai hapus akun. Setelah selesai: `docker compose stop`.

Sebelum rilis R1: naikkan dulu ke staging, jalankan migrasinya di sana, baru `dev` → `main`.
