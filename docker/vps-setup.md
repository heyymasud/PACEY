# Provisi VPS (S0-09) — langkah pemilik

VPS Hostinger (Ubuntu 22.04, 3,8 GB RAM, 1 vCPU) **dipakai bersama app lain** (livechat). nginx di host sudah memegang port 80/443, jadi PACEY tidak memasang reverse proxy sendiri: nginx meneruskan `pacey.web.id` ke container `web` di `127.0.0.1:3100`. Jangan mengubah atau me-restart container livechat.

Prasyarat: record DNS `A @ → IP VPS` untuk `pacey.web.id` sudah aktif (`nslookup pacey.web.id`), SSH key sudah bisa login.

1. **Swap 2 GB** (pengaman OOM):
   ```bash
   fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
   echo '/swapfile none swap sw 0 0' >> /etc/fstab
   sysctl vm.swappiness=10 && echo 'vm.swappiness=10' > /etc/sysctl.d/99-swap.conf
   ```
2. **User deploy** (dipakai GitHub Actions; tanpa kata sandi, anggota grup docker):
   ```bash
   adduser --disabled-password --gecos "" deploy && usermod -aG docker deploy
   install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
   ```
   Buat kunci khusus deploy di laptop (`ssh-keygen -t ed25519 -f ~/.ssh/pacey_deploy -N ""`), tambahkan isi `pacey_deploy.pub` ke `/home/deploy/.ssh/authorized_keys` (chmod 600, owner deploy).
3. **SSH key saja — DITUNDA (keputusan pemilik 2026-12-22)**: VPS dipakai bersama livechat; login kata sandi tetap aktif agar tidak berdampak ke livechat. Diterapkan saat PACEY pindah ke VPS sendiri: `PasswordAuthentication no` (juga di `/etc/ssh/sshd_config.d/50-cloud-init.conf`, yang menimpa file utama) dan `PermitRootLogin prohibit-password`; cek dulu `grep Accepted /var/log/auth.log` tidak ada login `password`.
4. **Firewall**: `ufw` sudah aktif; pastikan `ufw allow 22,80,443/tcp`.
5. **Update otomatis**: `apt install -y unattended-upgrades && dpkg-reconfigure -plow unattended-upgrades`. Reboot ("System restart required") di waktu sepi — menghentikan livechat sebentar.
6. **Folder app** `/opt/coach` (owner `deploy`): salin `docker/compose.yml` (selanjutnya disalin otomatis oleh workflow `deploy`), `docker/db-init/`, dan `db/migrations/` → `/opt/coach/migrations/`.
7. **`/opt/coach/.env`** (`chmod 600`, owner `deploy`): `GHCR_REPO=heyymasud/pacey`, `POSTGRES_DB=coach`, `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD`, `APP_OWNER_PASSWORD`, `APP_RLS_PASSWORD`, `APP_SYSTEM_PASSWORD`, `DATABASE_OWNER_URL`/`DATABASE_RLS_URL`/`DATABASE_SYSTEM_URL` (host `db`), `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `BETTER_AUTH_URL=https://pacey.web.id`, `APP_ENCRYPTION_KEY` (`openssl rand -base64 32`). Semua kata sandi acak. `compose.yml` membagikan variabel ini per service dan menolak jalan bila ada yang kosong. Opsional setelah OAuth intervals.icu disetujui (S0-02): `INTERVALS_CLIENT_ID`, `INTERVALS_CLIENT_SECRET`, `INTERVALS_WEBHOOK_SECRET`. Untuk AI: `NINEROUTER_PASSWORD` (huruf dan angka saja; diisi sebelum 9Router pertama kali jalan) dan `AI_ROUTER_API_KEY` (langkah 14); selama kosong, program memakai cadangan. Untuk push: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:<email pengelola>` (langkah 15); selama kosong, notifikasi hanya ada di dalam aplikasi.
8. **nginx + HTTPS**: salin `docker/nginx-pacey.conf` → `/etc/nginx/sites-available/pacey`, `ln -s` ke `sites-enabled`, `nginx -t && systemctl reload nginx`, lalu `certbot --nginx -d pacey.web.id` (pasang `certbot python3-certbot-nginx` bila belum ada).
9. **GitHub secrets**: `VPS_HOST`, `VPS_USER=deploy`, `VPS_SSH_KEY` (isi kunci privat `pacey_deploy`). Host key VPS di-pin di `deploy.yml` (`VPS_HOST_KEY`); bila VPS diganti, isi ulang dari `/etc/ssh/ssh_host_ed25519_key.pub` di VPS. Paket GHCR privat → `docker login ghcr.io` sebagai `deploy`.
10. Merge `dev` → `main` (atas keputusan pemilik) → workflow `deploy` membangun image, push ke GHCR, `docker compose pull && up -d` di `/opt/coach`. Rollback: ganti `:latest` di `compose.yml` dengan `:<SHA commit>`, lalu `docker compose up -d`.
11. **Akun pemilik**: `docker compose exec -e OWNER_PASSWORD=… web node --import tsx scripts/create-owner.ts <email> <nama>`.
12. **Monitor uptime** gratis (mis. UptimeRobot) ke `https://pacey.web.id/api/health`, notifikasi email.
13. Cek: `curl -I https://pacey.web.id` memuat `strict-transport-security`; `/api/health` 200.
14. **AI (9Router)**: buka dashboard lewat SSH tunnel (tidak pernah diekspos), masuk dengan `NINEROUTER_PASSWORD` dari `/opt/coach/.env`, masukkan API key resmi Groq, Google Gemini, dan OpenRouter, buat combo `pacey` dengan urutan `groq/openai/gpt-oss-120b`, `gemini/gemini-3.5-flash-lite`, `openrouter/z-ai/glm-5.3:free`, lalu buat endpoint key dan isi `AI_ROUTER_API_KEY` di `/opt/coach/.env`. Di OpenRouter matikan izin pemakaian data untuk pelatihan. Terapkan key dengan `docker compose up -d`, lalu uji di `/opt/coach`: `docker compose exec web npm run ai-smoke -- pacey`. Migrasi `005g` sudah menunjuk `ai.model.*` ke `pacey`; selama combo atau key belum ada, program memakai cadangan.
15. **Push**: di `/opt/coach` jalankan `docker compose exec web npx web-push generate-vapid-keys`, isi `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, dan `VAPID_SUBJECT` di `/opt/coach/.env`, lalu `docker compose up -d`. Sekali saja: kunci yang diganti membuat semua perangkat harus menyalakan notifikasi lagi. Cek: menu Notifikasi → Nyalakan notifikasi → notifikasi uji muncul.
