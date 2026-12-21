---
title: Sprint Checklist — AI Cycling Coach
domain: shared
type: plan
---

# Sprint Checklist — AI Cycling Coach

Tracker harian untuk [sprint-plan.md](sprint-plan.md) (rencana, jarang diubah). Baris di bawah dibangkitkan otomatis dari tabel task sprint plan dengan `bash scripts/plan/gen-checklist.sh docs/shared/plan/sprint-plan.md`; bila sprint plan direvisi, bangkitkan ulang lalu salin status & bukti yang sudah ada.

Legenda status: `[ ]` belum mulai · `[~]` sedang dikerjakan · `[x]` SELESAI (semua gerbang lolos) · `[!]` terblokir

**Perintah gerbang** (semua wajib exit 0 sebelum task boleh `[x]`):

| Gerbang | Perintah |
|---|---|
| build | `npm run build` (= `next build`) |
| typecheck | `npm run typecheck` (= `tsc --noEmit`) |
| lint | `npm run lint` (= `eslint . --max-warnings 0`) |
| arsitektur FSD | `npm run lint:fsd` (= `steiger ./src`) |
| test | `npm test` (= `vitest run`; uji DB butuh `docker compose up -d db`) |

**Aturan (berlaku untuk siapa pun yang mengerjakan, manusia atau AI):**

1. Task pindah ke `[x]` **hanya** bila semua gerbang Definition of Done (sprint plan § 3.2) lolos dan kolom `evidence:` terisi. Tidak pernah hanya karena "kode sudah ditulis".
2. `evidence:` wajib untuk `[x]`: ganti `—` dengan perintah yang dijalankan + ringkasan hasilnya, serta AC yang diverifikasi dan caranya (uji otomatis atau skenario yang dijalankan).
3. Gerbang gagal → tandai `[!]` dengan alasan. Jangan tandai selesai.
4. Dilarang melonggarkan gerbang: `.skip`/`.only`, mematikan aturan lint, `--no-verify`, `@ts-ignore`/`@ts-expect-error` baru, melebarkan tipe ke `any`.
5. Tidak ada error baru dan tidak ada warning baru dibanding sebelum task.
6. Task hanya boleh dimulai bila semua task di "bergantung pada" (lihat sprint plan) sudah `[x]`; task UI butuh brief `/impeccable shape` yang disetujui.
7. Sejak S0-10 selesai: `/code-audit <path yang diubah>` wajib 0 CRITICAL dan 0 WARNING (WARNING tersisa hanya dengan alasan di `evidence:` yang disetujui pemilik). Task UI: `/impeccable audit` tanpa temuan kritis. Akhir sprint: `/code-audit --full` tanpa CRITICAL.

## Sprint 0 — Fondasi & pra-build
- [x] **S0-01** (Pemilik) Rekam 1 ride dengan perangkat sendiri; pastikan muncul di intervals.icu lengkap dengan grafik HR — refs: C3, C9 (ASM-01) — evidence: (2026-12-21) Huawei Health terhubung (Download activities: semua tipe), tetapi DOWNLOAD OLD DATA 1 Sep–21 Des 2026 → "No activities found" walau izin sudah diberikan dan sudah disconnect/reconnect. Upload manual GPX ride 19 Des 2026 (64 km, 3:37) → terbaca sebagai Run (diubah manual ke Ride), sumber Upload, **tanpa stream HR** (Load kosong), perekaman ~2 dtk/titik (smart recording). **Lalu lewat Health Sync (Android)**: ride 19–20 Des 2026 masuk dengan HR (rata-rata 126 & 106 bpm, Load 118/37/34 terhitung) + data wellness (berat, HR istirahat, tidur, langkah) — screenshot kalender pemilik. ASM-01 terbukti; PRD ASM-01 direvisi (jalur sync = Health Sync).
- [ ] **S0-02** (Pemilik) Daftarkan OAuth app intervals.icu dengan scope § 4.1; catat status persetujuan — refs: C1, C2 (ASM-02) — evidence: (2026-12-21) Form `https://intervals.icu/oauth/apply` disiapkan (Website & Privacy Policy wajib; ada kolom Webhook URLs + Webhook Authorization Header → jawaban sebagian V-02). **Pemilik memutuskan menunda pengajuan sampai S0-09 (domain produksi)** agar formulir lengkap: website asli, redirect URI & webhook URL https, kebijakan privasi di domain. R0 tetap memakai API key, jadi tidak memblokir.
- [x] **S0-03** Scaffold repo: Next.js App Router + TypeScript strict + Tailwind v4 + ESLint + Vitest + pino; kerangka `app/` (re-export), `src/` layer FSD (`_app`, `_pages`, `widgets`, `features`, `entities`, `shared`), `server/`, `worker/`; alias `@/*` → `src/*`, `@server/*` → `server/*`; **isi perintah gerbang** di checklist & `CLAUDE.md`; CI GitHub Actions — refs: C6, NFR-CMP-01 — evidence: (2026-12-21) Next 16.5.3, React 19.3, TS 5.9 strict (+noUncheckedIndexedAccess), Tailwind 4.3, Vitest 5.1, pino 10; `app/` hanya re-export, `src/_app` + `src/shared/config` (ROUTES, EXTERNAL_URLS), `server/`, `worker/`; layer FSD lain dibuat saat slice pertama ada (git tidak melacak folder kosong). Alias `@/*`, `@server/*`. Gerbang: `npm run build`/`typecheck`/`lint`/`lint:fsd`/`test` → semua exit 0. Perintah gerbang diisi di checklist & CLAUDE.md. CI `.github/workflows/ci.yml` menjalankan perintah yang sama (+ DB via compose); **CI hijau di GitHub** (branch `dev`, run 50835276162, 2026-12-21): migrasi, typecheck, lint, Steiger, 22 uji termasuk RLS, build. Run pertama di `main` menemukan uji health bergantung pada antrean `tick` → diperbaiki (ba0bb58). Commit 51f8882.
- [x] **S0-10** Guardrail: `steiger.config.ts` (recommended + `fsd/no-wildcard-exports`, versi Steiger di-*pin*), `eslint.config.mjs` (batas `src`↔`server`, `any`, `ban-ts-comment`, `no-console`, hex warna, `check-file`, `exhaustive-deps`), `lefthook.yml` pre-commit, hook Claude Code PostToolUse di `.claude/settings.json`, langkah Steiger di CI. Bukti: satu file sengaja melanggar tiap aturan → ditolak di hook, pre-commit, dan CI; lalu dihapus — refs: NFR-MNT-02, NFR-AIS-01 — evidence: Bukti 2026-12-21: file pelanggar sengaja (`src/widgets/bad_Slice/ui/badName.tsx`, `src/features/aa`→`bb`, `server/bad/bad.ts`) → ESLint menolak: impor @server dari src, impor @/ dari server, `any`, `@ts-ignore`, `no-console`, hex warna, kelas `bg-[#…]`, folder bukan kebab-case, file ui bukan PascalCase, `exhaustive-deps`; Steiger (0.11.0 + plugin 0.9.0 di-pin) menolak cross-import slice & `export *`. Hook `node scripts/claude-lint-hook.mjs` → exit 2 + laporan; `git commit` → lefthook eslint+steiger exit 1, commit tidak terbentuk. File dihapus. **CI (2026-12-21)**: hijau di `dev` (run 50835276162); branch uji `chore/ci-guardrail-proof` (commit dengan `LEFTHOOK=0` hanya di branch uji, tidak di-merge) → run 50836201475 gagal di `npm run lint`: impor `@server/logger` dari `src/widgets` ditolak; run 50836417021 (impor server dibuang) gagal di `npm run lint:fsd`: "Forbidden cross-import from slice proof-b". Branch uji dihapus lokal & remote.
- [x] **S0-11** `/impeccable init` → `PRODUCT.md` dari PRD (persona, platform PWA mobile-first, mode *Operate*, bahasa Indonesia, aksesibilitas) — refs: NFR-ACC-01, NFR-USA-02 — evidence: (2026-12-21) `/impeccable init` → `PRODUCT.md` (platform web, PWA mobile-first, 4 situasi pakai dikonfirmasi pemilik lewat dialog, suara santai tapi tegas soal keselamatan, Bahasa Indonesia, aksesibilitas NFR-ACC-01..03, istilah + "?" NFR-USA-02). Pemilik menetapkan nama produk **PACEY** → OQ-02 PRD ditutup, R1-03 disesuaikan. Mode *Operate* dicatat per brief layar (aturan impeccable: mode milik brief layar). Tanpa DESIGN.md (S1-09).
- [x] **S0-12** Arah visual dengan impeccable (alur *new-work*) → `DESIGN.md` disetujui pemilik → `src/_app/styles/tokens.css` (Tailwind v4 `@theme`; pasangan teks/latar diuji kontras ≥4,5:1) → `/impeccable hooks on` — refs: NFR-ACC-01, NFR-ACC-02 — evidence: (2026-12-21) Alur *new-work* impeccable: ronde pertanyaan (anti-tujuan: AI slop, klinis, main-main, gaya AI chat; terang & gelap), halaman keputusan (seed 093cc20a) → pemilik memilih **Layar Data Bike Computer**. `tokens.css` (terang = LCD abu-hijau, gelap = layar berlampu latar; Barlow/Barlow Condensed, angka tabular; oranye hanya aksi utama). Kontras dicek reviewer: teks ≥4,5:1, garis field ≥3:1 di kedua mode. Kontrak arah di RootLayout. `DESIGN.md` + `.impeccable/design.json` ditulis documenter dari kode yang dibangun. Warna level keselamatan/label/zona belum ditetapkan (keputusan terbuka S1-10/S3). Gerbang 5/5 exit 0. **Selesai 2026-12-21:** pemilik menyetujui DESIGN.md; `/impeccable hooks on` (config `.impeccable/config.json` + manifest lokal `.claude/settings.local.json` ke skill global, karena skill tidak terpasang per proyek).
- [x] **S0-04** Docker Compose lokal (`db`, `9router`) + `scripts/migrate.ts` (kunci advisory) + migrasi 000–005 + `kysely-codegen` + `withUser()`; uji RLS: tanpa `app.user_id` atau dengan pengguna lain → 0 baris — refs: NFR-SEC-02, BR-ADM-02, NFR-MNT-01 — evidence: (2026-12-21) `compose.yml` (postgres:16 + init role `docker/db-init/00-roles.sh`; decolua/9router:0.6.3 → `/v1/models` 401 = hidup), `scripts/migrate.ts` (pg_advisory_lock; tabel better-auth → 001–005 → grant pgboss; dijalankan 2× → idempoten), SQL diekstrak dari arsitektur § 7, `kysely-codegen` → `server/db/types.ts` (`npm run db:types`), `withUser()`. Uji `server/db/rls.test.ts` lulus: pengguna B hanya melihat barisnya; tanpa app.user_id → 0 baris; menulis baris pengguna lain ditolak RLS; app_rls tak bisa membaca tabel better-auth. Temuan → dokumen direvisi: (1) `create extension pgcrypto` butuh superuser → pindah ke 000_roles + `grant create on database` untuk pg-boss; (2) tabel `session` latihan bentrok dengan better-auth → tabel sesi better-auth bernama `auth_session`. Gerbang 5/5 exit 0. Commit d176337.
- [x] **S0-05** `server/config` (cache 60 detik, error jelas bila nilai T3 null) + `server/crypto` AES-256-GCM + uji — refs: NFR-MNT-02, NFR-SEC-01 — evidence: (2026-12-21) `server/config` (`createConfig`, cache 60 dtk, error menyebut kunci bila null/tidak ada) + `server/crypto` (AES-256-GCM, IV 12 B acak | tag | ct). Uji: cache 59.999 vs 60.000 ms, null → error jelas, kunci hilang, baca seed nyata dari DB (`prg.ramp_ctl_max_per_week` = 4), round-trip, IV acak, data diubah → gagal, kunci ≠32 B → error. Gerbang 5/5 exit 0. Commit c194a93.
- [x] **S0-06** better-auth (`disableSignUp: true`, sesi di PostgreSQL) + `scripts/create-owner.ts` + halaman login — refs: FR-ONB-01 — evidence: Backend (2026-12-21): better-auth `disableSignUp`, sesi PostgreSQL `auth_session` 30 hari diperpanjang tiap hari pakai, `create-owner`; sign-up → 400, login → 200, beruntun → 429. Halaman `/masuk` sesuai brief disetujui (`docs/shared/design/briefs/login.md`): dijalankan di browser: kosong → pesan per field; sandi salah → alert + sandi dikosongkan; login benar → diarahkan; `?next=//jahat.example` diabaikan → `/hari-ini`; buka `/masuk` saat sudah login → `/hari-ini` (proxy). `safeNext` diuji Vitest (7 kasus). 375 px & desktop, terang & gelap ditangkap; detektor impeccable 0 temuan; finish review: 4 dari 5 perbaikan resolved, state memuat parsial (tidak bisa ditangkap; tanpa redup, label saja). Catatan: `/hari-ini` masih 404 sampai S3-04. **Selesai 2026-12-21:** `/impeccable audit login` → 20/20, tanpa temuan kritis (`docs/shared/design/audits/login.md`); P1 wordmark terpotong di 320 px + teks 200% diperbaiki dan diukur ulang. Gerbang 5/5 exit 0. D7 `/code-audit` belum berlaku (S0-10 belum `[x]`).
- [x] **S0-07** Worker pg-boss: `tick` 5 menit + `singletonKey` + heartbeat + `GET /api/health` — refs: BR-NTF-03, NFR-REL-01 — evidence: (2026-12-21) `worker/index.ts` (`npm run worker`): pg-boss 12.43, `tick` cron */5 → log tick 11:40:14Z; `createUserQueue` (policy `exclusive`) + `enqueueForUser` singletonKey `jenis:user:tanggal` — uji DB: duplikat slot → null, hari lain → job baru. `GET /api/health`: 200 `{ok:true,db:true,workerLastTickAt}`; DB dimatikan → 503 `{db:false}`; uji tick >10 menit → tidak sehat. Temuan → arsitektur § 5 direvisi (singletonKey butuh policy antrean di pg-boss v12; heartbeat = tick selesai). Gerbang 5/5 exit 0. Commit f6acab7.
- [x] **S0-08** Verifikasi V-01…V-06 terhadap dokumentasi API intervals.icu; tulis hasilnya ke arsitektur § 4.1 (revisi dokumen bila berbeda) — refs: C1, C2, NFR-API-01 — evidence: (2026-12-21) Diverifikasi dari spec OpenAPI `https://intervals.icu/api/v1/docs` (diunduh, skema dicek programatik) + forum resmi "API access" & "OAuth support". Hasil di arsitektur § 4.1 (kolom hasil per V-xx + batas rate resmi). V-01, V-03, V-05, V-06 ✅. **V-02 tidak terdokumentasi publik** (webhook diatur di Manage App setelah OAuth disetujui) → verifikasi ulang di S1-03; R0 pakai polling. **V-04 sebagian**: endpoint & `heartrate` ✅, `time`/`velocity_smooth` dipastikan dari respons nyata di S1-07.
- [~] **S0-09** Provisi VPS: Ubuntu LTS, SSH key saja, `ufw` 22/80/443, HTTPS + HSTS (nginx host + certbot, VPS bersama), compose produksi, deploy dari GHCR, monitor uptime gratis ke `/api/health` — refs: NFR-SEC-01 — evidence: Disiapkan (2026-12-21): `Dockerfile` (image dibangun lokal; container menjalankan migrasi lalu `next start`, `/api/health` 200), `docker/compose.yml` produksi (caddy, web, worker, db, 9router tanpa port publik), `docker/Caddyfile` (HTTPS otomatis + HSTS), `.github/workflows/deploy.yml` (GHCR → SSH → compose pull/up), runbook `docker/vps-setup.md`. Arsitektur § 9.2 disesuaikan (tanpa `output: standalone`). Sisa langkah pemilik: VPS, domain, secrets GitHub, monitor uptime.

## Sprint 1 — Data intervals.icu
- [ ] **S1-01** `server/intervals/client.ts` + `api_usage` (dinaikkan sebelum request, batas lunak 90/hari) + token bucket 8/detik + 429 → tunda sesuai Retry-After; abaikan aktivitas bersumber Strava — refs: NFR-API-01, C2, EC-DAT-06, BR-DAT-02 — evidence: —
- [ ] **S1-02** Koneksi: `POST /api/connection/api-key`, `POST /api/connection/check`, OAuth start/callback (uji penuh saat OAuth disetujui); 401/403 → status `terputus` + pengingat — refs: FR-ONB-03, BR-DAT-01, EC-DAT-01, NFR-SEC-01 — evidence: —
- [ ] **S1-03** Webhook `POST /api/webhooks/intervals` (verifikasi V-02) → `activity.route` → `activity.process` tahap ambil & simpan; dedup id intervals.icu; simpan sumber & nama perangkat; aktivitas non-sepeda tidak dinilai — refs: FR-DAT-01, EC-DAT-02, EC-DAT-04, NFR-MNT-01 — evidence: —
- [ ] **S1-04** `poll.activities` (tiap 15 menit, 05.00–21.00 lokal, koneksi `api_key` atau `poll_fallback`) + `reconcile` 03.00 (7 hari) + aktivasi `poll_fallback` — refs: BR-DAT-01, NFR-REL-01, BR-NTF-03 — evidence: —
- [ ] **S1-05** Impor riwayat bertahap (aktivitas sejauh tersedia + wellness 42 hari) di dalam anggaran request; sisa dilanjutkan besok — refs: FR-DAT-03, C3 — evidence: —
- [ ] **S1-06** `wellness.fetch` (jam gowes −60 menit, ulang +2 jam; saat app dibuka maks 1×/30 menit) + baca CTL/ATL/beban/zona dari intervals.icu + hitung Kesegaran % — refs: FR-DAT-02, FR-DAT-04, BR-DAT-03, BR-DAT-04, EC-DAT-07 — evidence: —
- [ ] **S1-07** `server/rules/hr-summary.ts` + uji dengan fixture stream ride nyata pemilik: detik bergerak, detik per zona, segmen di atas zona, `hr_quality` (`tidak_ada`/`rusak`/`ok`) — refs: FR-DAT-05, BR-INS-01, EC-DAT-03 — evidence: —
- [ ] **S1-08** `POST /api/sync` (cooldown 5 menit `SYNC_COOLDOWN`, `SYNC_DAILY_LIMIT`) — refs: FR-DAT-10, BR-DAT-01 — evidence: —
- [ ] **S1-10** Komponen dasar `src/shared/ui` (tombol, kartu, badge label + ikon, `InfoTip` "?", banner status, field form, kerangka tata letak mobile-first) + `shared/config` (`ROUTES`, `EXTERNAL_URLS`) + `widgets/app-shell` (navigasi) — refs: NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-USA-02, FR-DSB-03 — evidence: —

## Sprint 2 — Onboarding & pagar program
- [ ] **S2-01** Tabel `wilayah` dari dataset kode wilayah yang dipakai BMKG (cek lisensi) + `GET /api/wilayah` + kelurahan terdekat sekota — refs: FR-ONB-05, EC-ONB-02, BR-NTF-03 — evidence: —
- [ ] **S2-02** Layar onboarding 1–9 (kecuali skrining & hasil): bahasa ID, koneksi bisa dilewati, perangkat & sensor HR, profil + pantangan makanan, target, jadwal (jam gowes langkah 30 menit), disclaimer medis, panduan Add to Home Screen; `PUT /api/onboarding/step` simpan & lanjut — refs: FR-ONB-02, FR-ONB-03, FR-ONB-04, FR-ONB-05, FR-ONB-07, FR-ONB-08, FR-ONB-11, FR-ONB-13, FR-ONB-16, BR-SAF-07, AC-ONB-01, EC-ONB-01, UF-01, NFR-USA-01 — evidence: —
- [ ] **S2-03** Skrining (kuesioner draf pemilik, versi "1") + `POST /api/screening` + kunci program + `POST /api/safety/doctor-clearance` (buka kunci skrining & bendera merah sekaligus) — refs: FR-ONB-06, BR-SAF-08, BR-PRG-12, AC-ONB-02, EC-SAF-02 — evidence: —
- [ ] **S2-04** `server/rules/program.ts`: `buildConstraints` (fase, minggu siklus, kalibrasi, beban maks dari ramp, hari & menit, ride panjang, sesi berat maks, prioritas Z2 turun berat), `validateWeek`, `fallbackWeek` + uji properti (fallback selalu lolos) — refs: FR-PRG-02, FR-PRG-03, BR-PRG-01, BR-PRG-02, BR-PRG-03, BR-PRG-04, BR-PRG-09, BR-PRG-10, BR-PRG-11, BR-PRG-16, BR-PRG-17, AC-PRG-01, AC-PRG-02, EC-PRG-01, EC-PRG-02 — evidence: —
- [ ] **S2-05** Pengaturan: profil, jadwal, perangkat, target, bahasa, nada (default santai); perubahan berlaku minggu depan; `PUT …/profile` menyalin timezone; validasi `ride_time` — refs: FR-ONB-12, BR-PRG-13, AC-ONB-04, EC-PRG-04, BR-NTF-03 — evidence: —

## Sprint 3 — AI program & Hari ini
- [ ] **S3-01** 9Router (API key resmi, hanya jaringan internal) + `server/ai` (SDK `openai` ke 9Router) + `scripts/ai-smoke.ts`; pilih model gratis yang lolos 3 uji, isi `ai.model.*` — refs: NFR-CST-01, NFR-AIS-01 — evidence: —
- [ ] **S3-02** AI program mingguan: konteks minimal, zod, `validateWeek`, ulang 1× → `fallbackWeek` + penjelasan template; penjelasan minggu & per sesi; job `weekly.plan` Minggu 19.00 lokal + `weekly_report` + `GET /api/reports/weekly/:weekStart` — refs: FR-PRG-01, FR-PRG-04, BR-PRG-14, AC-PRG-03, NFR-AIS-01, NFR-PRV-02, BR-NTF-01, UF-05 — evidence: —
- [ ] **S3-03** `POST /api/onboarding/complete`: titik awal (kalibrasi bila riwayat <4 minggu) + program pertama minggu parsial + layar hasil "kenapa programmu begini" — refs: FR-ONB-09, FR-ONB-10, FR-PRG-11, AC-ONB-03 — evidence: —
- [ ] **S3-04** Halaman Hari ini + `GET /api/today`: kondisi tubuh, sesi hari ini, slot cuaca (data di S6), status peringatan, tren Kebugaran/Kesegaran, beban minggu, daftar ride, link intervals.icu; memakai komponen `shared/ui` (S1-10) — refs: FR-DSB-01, FR-DSB-02, FR-DSB-03, FR-DSB-04, AC-DAT-03, NFR-USA-02, NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-PRF-02 — evidence: —
- [ ] **S3-05** Check-in pagi 1 tap (segar/biasa/pegal/sakit) + `POST /api/checkin` — refs: FR-DSB-05 — evidence: —

## Sprint 4 — Fueling & sesi
- [ ] **S4-01** **OQ-08**: kurasi isi `fuel_item` (makanan lokal dari TKPI + produk olahraga dari label), dicek pemilik, masuk seed — refs: FR-FUE-04, BR-FUE-03 — evidence: —
- [ ] **S4-02** **OQ-06**: pemilik memutuskan tabel cairan & elektrolit (atau tetap tanpa angka ml); isi `fue.fluid_table` — refs: BR-FUE-04, BR-FUE-07 — evidence: —
- [ ] **S4-03** `server/rules/fueling.ts`: level Standar (batas inklusif), target g/jam & total, item dari stok yang lolos filter pantangan, jadwal per menit & per km (median 5 ride sejenis), cairan & elektrolit saat heat index ≥32°C, kondisi medis → saran umum + uji — refs: FR-FUE-01, FR-FUE-06, FR-FUE-07, FR-FUE-08, FR-FUE-09, BR-FUE-01, BR-FUE-04, BR-FUE-05, BR-FUE-06, BR-FUE-07, AC-FUE-01, AC-FUE-02, AC-FUE-04, EC-FUE-01, EC-FUE-02 — evidence: —
- [ ] **S4-04** Stok fueling saya: cari item, tambah item sendiri dari label, ganti dengan item sejenis berkarbo setara (`/api/fuel/items`, `/api/fuel/stock`) — refs: FR-FUE-05 — evidence: —
- [ ] **S4-05** Kartu Sebelum ride `GET /api/sessions/:id`: jenis, durasi, rentang HR, rencana fueling, saran makan sebelum ride sesuai jam gowes, slot cuaca — refs: FR-PRG-05, FR-FUE-02, UF-03 — evidence: —
- [ ] **S4-06** Geser sesi (`POST /api/sessions/:id/move`) + ganti sesi → kartu aksi + `POST /api/action-cards/:id/decide` + kedaluwarsa kartu (48 jam / tanggal lewat) di `tick` — refs: FR-PRG-06, FR-PRG-07, BR-PRG-07, BR-PRG-14, AC-PRG-05, UF-06 — evidence: —

## Sprint 5 — Insight & push
- [ ] **S5-01** `server/rules/compliance.ts`: urutan keputusan MTB+pergelangan → HR rusak/tidak ada → zona (toleransi lonjakan, panas, blok inti sesi berat) + uji semua AC-INS — refs: FR-INS-03, BR-INS-01, BR-INS-02, BR-INS-03, BR-INS-04, BR-INS-05, BR-INS-06, AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04, AC-INS-05, EC-INS-01, EC-DAT-03 — evidence: —
- [ ] **S5-02** Pencocokan aktivitas → sesi (tanggal lokal, terdekat durasi), ride bebas, aktivitas terlambat; `activity.process` menyimpan `session_assessment` sejak R0 — refs: BR-PRG-15, FR-PRG-10, FR-DAT-09, EC-PRG-03, EC-DAT-05 — evidence: —
- [ ] **S5-03** AI insight 7 bagian: konteks minimal, zod, validator (label = mesin aturan, tepat satu perbaikan, cek angka gizi), template fallback + `insight.retry`; evaluasi fueling & saran recovery; ride bebas tanpa label; penanda keterbatasan data — refs: FR-INS-01, FR-INS-02, FR-INS-06, FR-INS-07, FR-FUE-03, BR-INS-07, BR-INS-08, AC-INS-06, AC-FUE-03, AC-DAT-01, AC-DAT-02, NFR-REL-02, EC-INS-02, NFR-PRF-01, UF-04 — evidence: —
- [ ] **S5-04** Rasa ride 1 tap + `POST /api/insights/:id/rpe` → label dihitung ulang — refs: FR-INS-04 — evidence: —
- [ ] **S5-05** Web push: `public/sw.js`, `POST /api/push/subscribe`, tabel `notification` + kotak notifikasi, hapus langganan 404/410, izin notifikasi dari tap; push "Analisa ride-mu siap" — refs: FR-NTF-01, FR-NTF-02, FR-ONB-13, AC-NTF-01, EC-NTF-01 — evidence: —

## Sprint 6 — Adaptif harian, keselamatan, cuaca
- [ ] **S6-01** `server/rules/safety.ts` `evaluateDay` (4 sinyal, baseline 30 hari, 2 hari berturut, baris `safety_alert` harian, ≥3 hari, >7 hari → saran dokter) + uji — refs: FR-SAF-01, FR-SAF-02, BR-SAF-01, BR-SAF-02, AC-SAF-01, AC-SAF-02, AC-SAF-04 — evidence: —
- [ ] **S6-02** Adapter BMKG (per adm4, cache 3 jam, gabung slot ≤24 jam) + Open-Meteo AQI (cache 1 jam) + heat index Rothfusz + heat index aktivitas (±3 jam) + atribusi "Sumber: BMKG" + gagal → "cuaca tidak tersedia" — refs: FR-WEA-01, FR-WEA-02, FR-WEA-05, BR-INS-04, NFR-REL-03, EC-WEA-01 — evidence: —
- [ ] **S6-03** `server/rules/adjust.ts` + `daily.morning` (tandai terlewat → geser sesi berat terlewat, ride bebas berat → ganti santai, keselamatan, usulan cuaca) + `safety.reevaluate` + peringatan di Hari ini (warna + ikon + teks) + "tetap jalankan sesi asli" untuk Kuning/Oranye — refs: FR-PRG-08, BR-PRG-05, BR-PRG-06, BR-WEA-01, BR-WEA-02, BR-WEA-03, FR-WEA-03, FR-SAF-07, BR-SAF-04, AC-PRG-04, AC-PRG-06, AC-WEA-02, EC-SAF-01, EC-WEA-02, UF-02, NFR-ACC-02 — evidence: —
- [ ] **S6-04** `weather.evening` (`wea.evening_notify_time`, OQ-19) + push cuaca malam & pagi (template tanpa AI) — refs: FR-WEA-04, AC-WEA-01, UF-10 — evidence: —
- [ ] **S6-05** Mode jeda & lanjut (`/api/pause`, `/api/pause/resume`): sesi `dibatalkan`, minggu tidak maju, beban lanjut 80/60/50% — refs: FR-PRG-09, BR-PRG-08 — evidence: —
- [ ] **S6-06** Check-in "sakit" → Istirahat via `safety.reevaluate`; aturan sakit di penyesuaian harian — refs: BR-SAF-02, BR-SAF-05, FR-SAF-06 — evidence: —
- [ ] **S6-07** `inactivity.check` 10.00 (≥5 hari, bukan jeda, ulang tiap 3 hari) — refs: BR-NTF-02 — evidence: —

## Sprint 7 — Chat, memori, kualitas
- [ ] **S7-01** `POST /api/chat` SSE + `GET /api/chat/messages`: konteks data (aktivitas, metrik, program, memori, cuaca, stok), prompt sistem (cakupan, tanpa diagnosis, tanpa angka gizi, nada, bahasa, disclaimer kesehatan), data eksternal dibungkus sebagai data — refs: FR-CHT-01, FR-CHT-02, FR-CHT-07, FR-CHT-08, BR-CHT-01, BR-CHT-04, BR-CHT-06, FR-SAF-05, BR-SAF-07, AC-CHT-03, NFR-PRF-03, NFR-PRV-02 — evidence: —
- [ ] **S7-02** `detectRedFlag` sebelum LLM (daftar `saf.red_flag_terms`) + `POST /api/safety/red-flag` + layar 112 & 119 + kunci program, tanpa opsi abaikan — refs: FR-SAF-03, BR-SAF-03, BR-PRG-12, AC-SAF-03, EC-CHT-02, UF-09 — evidence: —
- [ ] **S7-03** Tool chat (hanya mengusulkan): geser, ganti, jeda, lanjut, lapor nyeri → validasi mesin aturan sebelum kartu dibuat; permintaan yang melanggar ditolak + alternatif valid; alur tanya-jawab nyeri/cedera — refs: FR-CHT-03, BR-CHT-02, FR-SAF-04, BR-SAF-06, AC-CHT-01, EC-CHT-01, UF-07, UF-08 — evidence: —
- [ ] **S7-04** Memori: tool `save_memory`, halaman "Yang coach ingat tentang kamu" (lihat, koreksi, hapus = soft delete, tidak dipakai lagi) — refs: FR-CHT-04, FR-CHT-05, BR-CHT-05, AC-CHT-02 — evidence: —
- [ ] **S7-05** Tombol "Tanya coach soal ride ini" (chat dengan `contextActivityId`) — refs: FR-INS-05 — evidence: —
- [ ] **S7-06** 👍/👎 + alasan pada insight & jawaban chat (`POST /api/ratings`) + halaman ringkasan metrik sukses (`GET /api/metrics/summary`) — refs: FR-QLT-01, FR-QLT-02, AC-QLT-01 — evidence: —

## Sprint 8 — Pengerasan & rilis R0
- [ ] **S8-01** Usulan zona HR (`server/rules/zones.ts`): HR maks baru > pengaturan + 3 bpm, HR ok, bukan MTB+pergelangan → kartu `zona`; Setuju → tulis ke intervals.icu (V-06); Tolak → tidak berubah — refs: FR-DAT-06, AC-DAT-04 — evidence: —
- [ ] **S8-02** Regresi: jalankan semua AC R0 (otomatis + skenario manual tercatat); cek angka T3 tidak ditanam di kode; cek pemakaian request intervals.icu 1 minggu < 90/hari — refs: NFR-API-01, NFR-MNT-01, NFR-MNT-02 — evidence: —
- [ ] **S8-03** Verifikasi NFR: Hari ini ≤3 detik (Fast 4G), chat mulai ≤5 detik, insight ≤5/20 menit; kontras WCAG AA, non-warna, target sentuh 44 px; Android Chrome, iOS Safari ≥16.4 (push), desktop; onboarding ±5 menit — refs: NFR-PRF-01, NFR-PRF-02, NFR-PRF-03, NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-CMP-01, NFR-USA-01, NFR-USA-02 — evidence: —
- [ ] **S8-04** Keamanan: uji RLS semua tabel, token terenkripsi, cek `Origin` non-GET, rahasia di `.env` (chmod 600), hardening server, dashboard 9Router tidak terekspos, uji kolom terlarang tidak terkirim ke LLM — refs: NFR-SEC-01, NFR-SEC-02, NFR-PRV-02, NFR-AIS-01 — evidence: —
- [ ] **S8-05** Backup `pg_dump -Fc` harian terenkripsi (`age`), simpan 7 hari + salinan di luar VPS; **uji pemulihan** ke database kosong — refs: NFR-REL-04 — evidence: —
- [ ] **S8-06** Jalankan `audit-implementation` (kode vs PRD/arsitektur R0), `/code-audit --full`, dan `/impeccable audit` seluruh layar R0; perbaiki temuan — refs: FR-QLT-02 (G1–G4 terukur) — evidence: —
- [ ] **S8-07** Rilis R0: pemilik menjalankan onboarding nyata di produksi; masa uji 8 minggu dimulai — refs: UF-01 — evidence: —

## Masa uji R0 (8 minggu, bukan sprint pengembangan)
- [ ] **UJ-01** Pakai harian; catat bug & ketidakcocokan; perbaikan didahulukan dari pekerjaan R1 — refs: G1, G2, G3 — evidence: —
- [ ] **UJ-02** **OQ-13**: kalibrasi mingguan angka T3 lewat `config_value` (ambang kepatuhan, toleransi, ramp, sinyal keselamatan, definisi ride berat, kalibrasi); catat setiap perubahan — refs: NFR-MNT-02 — evidence: —
- [ ] **UJ-03** Minggu ke-8: ukur G1–G4 dari ringkasan metrik; putuskan lanjut R1 atau perpanjang R0 — refs: FR-QLT-02 — evidence: —

## R1 — garis besar

### R1-A — Gerbang & klub
- [ ] **R1-01** Staging (compose project kedua, DB & domain terpisah) + uji pemulihan sebelum R1 — refs: NFR-REL-04 — evidence: —
- [ ] **R1-02** Model AI berbayar tanpa pelatihan data (lolos `ai-smoke`) + `ai_call` + anggaran + `ai.cost_report` — refs: NFR-PRV-01, NFR-CST-01 — evidence: —
- [ ] **R1-03** Kebijakan privasi + persetujuan eksplisit sebelum data diproses; nama produk PACEY (OQ-02 ditutup di S0-11) dipakai di kebijakan privasi — refs: FR-ONB-14, NFR-PRV-01 — evidence: —
- [ ] **R1-04** **OQ-09**: kuesioner skrining final ditinjau dokter (versi "2") — refs: BR-SAF-08 — evidence: —
- [ ] **R1-05** Pindah pemilik dari API key ke OAuth; OAuth wajib untuk pengguna baru — refs: FR-DAT-01, C1 — evidence: —
- [ ] **R1-06** Migrasi 006 + undangan (`POST /api/admin/invites`, `/undangan/:code`, accept dalam satu transaksi) + **OQ-18** — refs: FR-ADM-01, FR-ONB-01, BR-ADM-01, EC-ADM-01, UF-11 — evidence: —
- [ ] **R1-07** Daftar pengguna admin tanpa data kesehatan (`admin_list_users()`) — refs: FR-ADM-02, BR-ADM-02, AC-ADM-02 — evidence: —
- [ ] **R1-08** Hapus akun + putus koneksi + `retention.daily` (≤30 hari, chat >12 bulan diringkas) — refs: FR-ADM-03, FR-ADM-04, FR-DAT-08, BR-ADM-03, BR-ADM-04, AC-ADM-01, UF-13 — evidence: —

### R1-B — Pengalaman klub
- [ ] **R1-09** Bahasa Inggris UI & coach — refs: FR-ONB-02 — evidence: —
- [ ] **R1-10** Nada coach Formal / Tegas (isi saran setara) — refs: FR-CHT-08, BR-CHT-06 — evidence: —
- [ ] **R1-11** Kuota chat 20 pesan/hari + penghitung sisa — refs: FR-CHT-06, BR-CHT-03, AC-CHT-04 — evidence: —
- [ ] **R1-12** Upload FIT/GPX + dedup SHA-256 (V-07) — refs: FR-DAT-07, UF-15 — evidence: —
- [ ] **R1-13** Level fueling Terlatih (ambang dari uji R0) — refs: FR-FUE-06, BR-FUE-02 — evidence: —

### R1-C — Gamifikasi
- [ ] **R1-14** `server/rules/xp.ts` + ledger XP + `xp.backfill` dari riwayat R0 — refs: FR-GAM-01, FR-GAM-06, BR-GAM-01, BR-GAM-02, BR-GAM-03, BR-GAM-06, AC-GAM-01, AC-GAM-02, EC-GAM-01 — evidence: —
- [ ] **R1-15** Avatar 6 tier × 2 gender, tier tidak turun, ambang XP dari uji R0; **OQ-17** ilustrasi — refs: FR-GAM-02, BR-GAM-04, BR-GAM-05, AC-GAM-03, UF-14 — evidence: —
- [ ] **R1-16** 3 misi mingguan + `mission.reset` (misi bonus divalidasi mesin aturan) — refs: FR-GAM-03, BR-GAM-07 — evidence: —
- [ ] **R1-17** Lencana + bukti progres + rapor bulanan `progress.monthly` — refs: FR-GAM-04, FR-GAM-05, BR-GAM-08, BR-GAM-09 — evidence: —

### R1-D — Event
- [ ] **R1-18** Tambah event + cek kesiapan + 3 opsi + satu event utama / event latihan + tool `propose_event` — refs: FR-EVT-01, FR-EVT-02, FR-EVT-03, BR-EVT-01, BR-EVT-02, BR-EVT-04, AC-EVT-01, UF-12 — evidence: —
- [ ] **R1-19** Fase puncak & taper (pemetaan CTL dari uji R0) — refs: FR-EVT-04, BR-EVT-03 — evidence: —
- [ ] **R1-20** Kartu Rencana hari H (H-3) + carb loading + profil GPX & water station — refs: FR-EVT-05, FR-EVT-07, FR-EVT-08, BR-EVT-05, BR-EVT-06, AC-EVT-02 — evidence: —
- [ ] **R1-21** Setelah event: analisa + minggu pemulihan + lencana event — refs: FR-EVT-06 — evidence: —
- [ ] **R1-22** Regresi & rilis R1 (`audit-implementation`); ukur G5 4 minggu setelah onboarding teman — refs: FR-ADM-02 — evidence: —
