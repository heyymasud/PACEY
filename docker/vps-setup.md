# Provisi VPS (S0-09) — langkah pemilik

Prasyarat: VPS Hostinger Indonesia ≥4 GB RAM, Ubuntu LTS, domain mengarah ke IP VPS, repo GitHub sudah di-push.

1. **SSH key saja**: salin kunci publik (`ssh-copy-id`), lalu di `/etc/ssh/sshd_config`: `PasswordAuthentication no`, `PermitRootLogin no`; `sudo systemctl restart ssh`.
2. **Firewall**: `sudo ufw allow 22,80,443/tcp && sudo ufw enable`.
3. **Update otomatis**: `sudo apt install unattended-upgrades && sudo dpkg-reconfigure -plow unattended-upgrades`.
4. **Docker**: pasang Docker Engine + compose plugin (docs.docker.com/engine/install/ubuntu).
5. **Folder app** `/opt/coach`: salin `docker/compose.yml`, `docker/Caddyfile`, `docker/db-init/`, dan `db/migrations/` → `/opt/coach/migrations/`.
6. **`/opt/coach/.env`** (`chmod 600`): `DOMAIN`, `GHCR_REPO` (owner/repo), `POSTGRES_DB=coach`, `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD`, `APP_OWNER_PASSWORD`, `APP_RLS_PASSWORD`, `APP_SYSTEM_PASSWORD`, `DATABASE_OWNER_URL`/`DATABASE_RLS_URL`/`DATABASE_SYSTEM_URL` (host `db`), `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `BETTER_AUTH_URL=https://<domain>`, `APP_ENCRYPTION_KEY` (`openssl rand -base64 32`). Semua kata sandi acak.
7. **GitHub secrets**: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`; `docker login ghcr.io` di VPS bila paket GHCR privat.
8. Push ke `main` → workflow `deploy` membangun image, push ke GHCR, `docker compose pull && up -d`.
9. **Akun pemilik**: `docker compose exec -e OWNER_PASSWORD=… web node --import tsx scripts/create-owner.ts <email> <nama>`.
10. **Monitor uptime** gratis (mis. UptimeRobot) ke `https://<domain>/api/health`, notifikasi email.
11. Cek: `curl -I https://<domain>` memuat header `strict-transport-security`; `/api/health` 200.
