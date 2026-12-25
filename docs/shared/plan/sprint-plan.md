---
title: Sprint Plan — AI Cycling Coach
domain: shared
type: plan
---

# Sprint Plan — AI Cycling Coach (nama kerja)

| | |
|---|---|
| Versi dokumen | 1.5 |
| Tanggal | 2026-12-25 |
| Status | Draft — menunggu review pemilik |
| Sumber | [PRD v1.2](../requirement/prd.md) · [Arsitektur v1.2](../guideline/architecture.md) · [Pedoman FSD](../../fsd_guideline.md) |
| Tracker harian | [sprint-checklist.md](sprint-checklist.md) |

**Changelog**

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-21 | Versi awal: R0 dirinci per task (Sprint 0–8 + masa uji), R1 garis besar (4 sprint), R2 di backlog |
| 1.1 | 2026-12-21 | Keputusan pemilik: frontend FSD (arsitektur v1.2, [Pedoman FSD](../../fsd_guideline.md)), backend `server/`; guardrail Steiger + ESLint + lefthook + hook Claude Code (task S0-10); desain UI/UX dengan impeccable (S0-11, S1-09, S1-10, DoR 6, DoD D8); gerbang `/code-audit` per task (D7) & per akhir sprint; risiko FSD & Steiger beta |
| 1.2 | 2026-12-21 | Keputusan pemilik: arah visual (S1-09) dipindah ke Sprint 0 sebagai **S0-12**, sebelum halaman login (S0-06 kini bergantung pada S0-12); S1-10 bergantung pada S0-12 |
| 1.3 | 2026-12-25 | R1-A dirinci menjadi 19 task S (ID lama + huruf) dengan kolom "Tanpa pemilik"; ID baru PRD 1.14 (FR-ADM-06, BR-ADM-05/06, AC-ADM-03, EC-ADM-02) dipetakan; BR-NTF-04 dipetakan ke S6-07; OQ-18 ditutup |
| 1.4 | 2026-12-25 | Keputusan pemilik: R1 dibangun penuh tanpa menunggu hasil uji R0, dengan angka awal sementara (T3) yang disesuaikan kemudian. R1-13 dan R1-14 tidak lagi bergantung pada UJ-03; R1-15 dan R1-19 memakai angka sementara; task penyesuaian UJ-04 ditambahkan. Gerbang membuka R1 untuk teman tidak berubah |
| 1.5 | 2026-12-25 | R1-B dirinci menjadi 14 task S (ID lama + huruf) dengan kolom "Tanpa pemilik"; R1-11 hanya bergantung pada hitungan biaya (R1-02a), bukan model berbayar |
| 1.6 | 2026-12-25 | R1-D dirinci menjadi 18 task S (ID lama + huruf) dengan kolom "Tanpa pemilik" |

## 1. Metodologi & asumsi

| Hal | Keputusan |
|---|---|
| Tim | 1 orang (pemilik), **full-time**, dibantu AI coding |
| Panjang sprint | **2 minggu** (10 hari kerja) |
| Cakupan | **R0 dirinci per task.** R1 garis besar (task kasar, tetap ber-ID requirement): angka yang idealnya dari data R0 (XP, level fueling Terlatih, taper) memakai angka awal sementara (T3), disesuaikan di UJ-04. R2 di backlog (§ 6) |
| Estimasi | T-shirt, satuan hari kerja **dengan bantuan AI**: **S** ≤ ½ hari · **M** 1–2 hari · **L** 3–4 hari. Belum ada data velocity; Sprint 0 menjadi kalibrasi pertama, estimasi sprint berikutnya disesuaikan di retro |
| Kapasitas | ±10 hari/sprint; target isi ±10–12 hari estimasi (estimasi AI-assisted cenderung optimis) |
| Mulai | Senin 2026-12-28 (tanggal di Gantt = perkiraan) |
| Deadline | Tidak ada; urutan mengikuti dependensi teknis |
| R1 selama uji R0 | Pembangunan R1 berjalan **paralel** dengan masa uji R0 (8 minggu), tetapi **bug & kalibrasi R0 selalu didahulukan**. R1 baru dibuka untuk teman setelah gerbang G1–G4 + gerbang R1 (PRD § 20) |

## 2. Pemetaan epic

| Epic | Modul arsitektur (§ 3.2) | Fitur PRD | Sprint |
|---|---|---|---|
| E0 Fondasi | repo (FSD `src/` + `server/`), `server/db`, `server/config`, `server/crypto`, worker, Docker, CI, guardrail § 3.5 | C6, NFR-SEC-*, NFR-MNT-02, FR-ONB-01 | S0 |
| E0b Desain UI/UX | impeccable § 3.6: `PRODUCT.md`, `DESIGN.md`, `tokens.css`, `shared/ui`, brief per layar | § 12 PRD, NFR-ACC-*, NFR-USA-02 | S0, S1, tiap task UI |
| E1 Data intervals.icu | `server/intervals`, webhook, `hr-summary.ts` | DAT | S1, S5 |
| E2 Onboarding & pengaturan | `app/(onboarding)`, `app/(app)/pengaturan`, `wilayah` | ONB | S2, S3 |
| E3 Program adaptif | `program.ts`, `adjust.ts`, `weekly.plan`, `daily.morning` | PRG | S2, S3, S4, S6 |
| E4 Hari ini & metrik | `app/(app)/hari-ini` | DSB | S3 |
| E5 Fueling | `fueling.ts`, `fuel_item` | FUE | S4, S5 |
| E6 Insight pasca-ride | `compliance.ts`, `activity.process`, `server/ai/insight.ts` | INS | S5 |
| E7 Notifikasi | `server/push`, `public/sw.js` | NTF | S5, S6 |
| E8 Keselamatan | `safety.ts`, `/api/safety/*` | SAF | S2, S6, S7 |
| E9 Cuaca | `server/weather`, `weather.ts`, `weather.evening` | WEA | S6 |
| E10 Chat & memori | `app/api/chat`, `server/chat` | CHT | S7 |
| E11 Kualitas coach | `app/api/ratings`, `app/(app)/ringkasan` | QLT | S7 |
| E12 Rilis R0 & uji | semua | NFR, G1–G4 | S8, Uji R0 |
| E13 Klub (R1) | `app/(admin)`, migrasi 006, staging | ADM, ONB-14, privasi | R1-A |
| E14 Pengalaman klub (R1) | i18n, nada, kuota, upload, fueling Terlatih | ONB-02, CHT, DAT-07, FUE-06 | R1-B |
| E15 Gamifikasi (R1) | `xp.ts`, avatar | GAM | R1-C |
| E16 Event (R1) | `app/(app)/event` | EVT | R1-D |

## 3. Definition of Ready / Definition of Done

### 3.1 Definition of Ready (task boleh dimulai bila semua benar)

1. Task mengutip ≥1 ID FR/BR/AC/NFR/EC dari PRD.
2. Rujukan bagian arsitektur ada dan masih berlaku.
3. Semua task di kolom "Bergantung pada" sudah `[x]` di checklist.
4. Tidak ada OQ terbuka yang memblokir task itu (OQ pemblokir tercatat di kolom task; lihat § 8).
5. Untuk task yang memanggil intervals.icu: kode verifikasi V-xx yang relevan sudah diverifikasi (S0-08).
6. **Task UI** (membuat/mengubah layar di `src/_pages` atau `src/widgets`): brief `/impeccable shape` untuk layar itu sudah ada di `docs/shared/design/briefs/` dan disetujui pemilik (arsitektur § 3.6). Slice baru sudah tercantum di peta slice [Pedoman FSD](../../fsd_guideline.md) § 4, atau ditambahkan di task yang sama.

### 3.2 Definition of Done (gerbang keras — semuanya wajib)

| # | Gerbang | Cara membuktikan |
|---|---|---|
| D1 | Semua perintah gerbang exit 0: **build, typecheck, lint, arsitektur (Steiger), test** | Perintahnya **TBD — diisi di task S0-03/S0-10** (rencana: `npm run build`, `npm run typecheck` = `tsc --noEmit`, `npm run lint` = `eslint .`, `npm run lint:fsd` = `steiger ./src`, `npm test` = `vitest run`), lalu dicatat di checklist & `CLAUDE.md` |
| D2 | **Tidak ada error baru dan tidak ada warning baru** dibanding sebelum task | Bandingkan keluaran lint/typecheck/build sebelum & sesudah |
| D3 | Setiap AC yang dikutip task **diverifikasi dengan dijalankan** (uji Vitest otomatis, atau skenario manual yang benar-benar dijalankan di app), bukan disimpulkan dari membaca kode | Nama uji / langkah skenario + hasil |
| D4 | Bukti dicatat di kolom `evidence:` checklist: perintah yang dijalankan + ringkasan hasil | Klaim tanpa bukti = belum selesai |
| D5 | BR terkait tidak dilanggar; logika mesin aturan (`server/rules/*`) punya uji Vitest | Daftar uji |
| D6 | Tabel baru: RLS aktif (`force`) + uji isolasi (pengguna lain = 0 baris); angka T3 dibaca dari `config_value`, bukan ditanam di kode (NFR-MNT-02) | Uji RLS + grep angka |
| D7 | **`/code-audit <path yang diubah>`**: 0 CRITICAL dan 0 WARNING. WARNING boleh tersisa hanya bila alasannya dicatat di `evidence:` dan disetujui pemilik. Berlaku sejak S0-10 selesai | Ringkasan baris 📊 SUMMARY laporan |
| D8 | **Task UI**: `/impeccable audit <layar>` tanpa temuan kritis; layar dicek di lebar HP (375 px) dan desktop | Ringkasan laporan + tangkapan layar |

**Gerbang akhir sprint** (sebelum sprint goal dianggap tercapai): `/code-audit --full` tanpa CRITICAL, dan temuan WARNING dibuat task perbaikan di sprint berikutnya. Berlaku mulai Sprint 1.

**Dilarang** melonggarkan gerbang agar lolos: melewati/menonaktifkan uji (`.skip`, `.only`), mematikan aturan lint, `--no-verify`, `@ts-ignore`/`@ts-expect-error` baru, melebarkan tipe ke `any`. Gerbang gagal → perbaiki akar masalahnya, atau tandai task `[!]` dengan alasan. **Jangan pernah** menandai `[x]`.

### 3.3 NFR lintas task

NFR berikut tidak punya satu task tersendiri; diterapkan di setiap task yang menyentuhnya dan **diverifikasi ulang final di S8**:

| NFR | Diterapkan di | Verifikasi final |
|---|---|---|
| NFR-SEC-01, NFR-SEC-02 | S0-04, S0-05, S1-02, setiap tabel baru | S8-04 |
| NFR-PRV-02, NFR-AIS-01 | S3-01, S3-02, S5-03, S7-01, S7-03 | S8-04 |
| NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-USA-02 | Setiap task UI (token warna di S0-12, komponen dasar termasuk "?" di S1-10) | S8-03 |
| NFR-PRF-01, NFR-PRF-02, NFR-PRF-03 | S5-03, S3-04, S7-01 | S8-03 |
| NFR-CMP-01 | Setiap task UI; push iOS di S5-05 | S8-03 |
| NFR-API-01 | S1-01 dan semua task yang memanggil intervals.icu | S8-02 |
| NFR-MNT-01, NFR-MNT-02 | S1-03, S0-05 dan semua angka T3 | S8-02 |

## 4. Roadmap sprint

```mermaid
gantt
  title AI Cycling Coach — perkiraan jadwal (sprint 2 minggu)
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  section R0 build
  S0 Fondasi                 :s0, 2026-12-28, 14d
  S1 Data intervals.icu      :s1, after s0, 14d
  S2 Onboarding & pagar      :s2, after s1, 14d
  S3 AI program & Hari ini   :s3, after s2, 14d
  S4 Fueling & sesi          :s4, after s3, 14d
  S5 Insight & push          :s5, after s4, 14d
  S6 Adaptif, keselamatan, cuaca :s6, after s5, 14d
  S7 Chat & memori           :s7, after s6, 14d
  S8 Pengerasan & rilis R0   :s8, after s7, 14d
  section R0 uji
  Masa uji 8 minggu (G1–G4)  :uj, after s8, 56d
  section R1 (garis besar)
  R1-A Gerbang & klub        :r1a, after s8, 14d
  R1-B Pengalaman klub       :r1b, after r1a, 14d
  R1-C Gamifikasi            :r1c, after r1b, 14d
  R1-D Event                 :r1d, after r1c, 14d
  Buka R1 (bila gerbang lolos) :milestone, after uj, 0d
```

## 5. Rincian per sprint

Kolom: **ID** · **Deskripsi** · **Ref PRD** · **Ref arsitektur** · **Est** · **Bergantung pada**.

### Sprint 0 — Fondasi & pra-build

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S0-01 | (Pemilik) Rekam 1 ride dengan perangkat sendiri; pastikan muncul di intervals.icu lengkap dengan grafik HR | C3, C9 (ASM-01) | § 4.1 | S | — |
| S0-02 | (Pemilik) Daftarkan OAuth app intervals.icu dengan scope § 4.1; catat status persetujuan | C1, C2 (ASM-02) | § 4.1 | S | — |
| S0-03 | Scaffold repo: Next.js App Router + TypeScript strict + Tailwind v4 + ESLint + Vitest + pino; kerangka `app/` (re-export), `src/` layer FSD (`_app`, `_pages`, `widgets`, `features`, `entities`, `shared`), `server/`, `worker/`; alias `@/*` → `src/*`, `@server/*` → `server/*`; **isi perintah gerbang** di checklist & `CLAUDE.md`; CI GitHub Actions | C6, NFR-CMP-01 | § 1.3, § 3.1, § 9.4, Pedoman FSD § 1–2 | M | — |
| S0-10 | Guardrail: `steiger.config.ts` (recommended + `fsd/no-wildcard-exports`, versi Steiger di-*pin*), `eslint.config.mjs` (batas `src`↔`server`, `any`, `ban-ts-comment`, `no-console`, hex warna, `check-file`, `exhaustive-deps`), `lefthook.yml` pre-commit, hook Claude Code PostToolUse di `.claude/settings.json`, langkah Steiger di CI. Bukti: satu file sengaja melanggar tiap aturan → ditolak di hook, pre-commit, dan CI; lalu dihapus | NFR-MNT-02, NFR-AIS-01 | § 3.5, Pedoman FSD § 6–7 | M | S0-03 |
| S0-11 | `/impeccable init` → `PRODUCT.md` dari PRD (persona, platform PWA mobile-first, mode *Operate*, bahasa Indonesia, aksesibilitas) | NFR-ACC-01, NFR-USA-02 | § 3.6 | S | S0-03 |
| S0-12 | Arah visual dengan impeccable (alur *new-work*) → `DESIGN.md` disetujui pemilik → `src/_app/styles/tokens.css` (Tailwind v4 `@theme`; pasangan teks/latar diuji kontras ≥4,5:1) → `/impeccable hooks on` | NFR-ACC-01, NFR-ACC-02 | § 3.6 | M | S0-11 |
| S0-04 | Docker Compose lokal (`db`, `9router`) + `scripts/migrate.ts` (kunci advisory) + migrasi 000–005 + `kysely-codegen` + `withUser()`; uji RLS: tanpa `app.user_id` atau dengan pengguna lain → 0 baris | NFR-SEC-02, BR-ADM-02, NFR-MNT-01 | § 6, § 7, § 10.1 | M | S0-03 |
| S0-05 | `server/config` (cache 60 detik, error jelas bila nilai T3 null) + `server/crypto` AES-256-GCM + uji | NFR-MNT-02, NFR-SEC-01 | § 3.1, § 10.1 | S | S0-04 |
| S0-06 | better-auth (`disableSignUp: true`, sesi di PostgreSQL) + `scripts/create-owner.ts` + halaman login | FR-ONB-01 | § 8.7, § 10.1 | M | S0-04, S0-12 |
| S0-07 | Worker pg-boss: `tick` 5 menit + `singletonKey` + heartbeat + `GET /api/health` | BR-NTF-03, NFR-REL-01 | § 5, § 9.4 | S | S0-04 |
| S0-08 | Verifikasi V-01…V-06 terhadap dokumentasi API intervals.icu; tulis hasilnya ke arsitektur § 4.1 (revisi dokumen bila berbeda) | C1, C2, NFR-API-01 | § 4.1 | S | — |
| S0-09 | Provisi VPS: Ubuntu LTS, SSH key saja, `ufw` 22/80/443, HTTPS + HSTS (nginx host + certbot, VPS bersama), compose produksi, deploy dari GHCR, monitor uptime gratis ke `/api/health` | NFR-SEC-01 | § 9.1, § 9.2, § 9.4, § 10.1 | M | S0-03, S0-06, S0-07 |

**Sprint goal check:** buka domain produksi via HTTPS → login sebagai pemilik berhasil, pendaftaran publik ditolak; `/api/health` hijau; uji RLS lulus di CI; ASM-01 terbukti (screenshot grafik HR ride pemilik di intervals.icu); impor `@server/*` dari `src/widgets` ditolak ESLint dan impor antar-slice ditolak Steiger, di hook Claude Code, pre-commit, dan CI.

### Sprint 1 — Data intervals.icu

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S1-01 | `server/intervals/client.ts` + `api_usage` (dinaikkan sebelum request, batas lunak 90/hari) + token bucket 8/detik + 429 → tunda sesuai Retry-After; abaikan aktivitas bersumber Strava | NFR-API-01, C2, EC-DAT-06, BR-DAT-02 | § 4.1 | M | S0-05, S0-08 |
| S1-02 | Koneksi: `POST /api/connection/api-key`, `POST /api/connection/check`, OAuth start/callback (uji penuh saat OAuth disetujui); 401/403 → status `terputus` + pengingat | FR-ONB-03, BR-DAT-01, EC-DAT-01, NFR-SEC-01 | § 4.1, § 8.1 | M | S1-01 |
| S1-03 | Webhook `POST /api/webhooks/intervals` (verifikasi V-02) → `activity.route` → `activity.process` tahap ambil & simpan; dedup id intervals.icu; simpan sumber & nama perangkat; aktivitas non-sepeda tidak dinilai | FR-DAT-01, EC-DAT-02, EC-DAT-04, NFR-MNT-01 | § 2.2, § 4.1, § 8.1 | M | S1-02, S0-07 |
| S1-04 | `poll.activities` (tiap 15 menit, 05.00–21.00 lokal, koneksi `api_key` atau `poll_fallback`) + `reconcile` 03.00 (7 hari) + aktivasi `poll_fallback` | BR-DAT-01, NFR-REL-01, BR-NTF-03, EC-DAT-08, EC-DAT-09 | § 4.1, § 5 | M | S1-03 |
| S1-05 | Impor riwayat (aktivitas sejauh tersedia + wellness 42 hari, 3 request; ringkasan HR hanya 7 hari terakhir) di dalam anggaran request; anggaran habis → diulang besok | FR-DAT-03, C3 | § 4.1 | M | S1-03 |
| S1-06 | `wellness.fetch` (jam gowes −60 menit, ulang +2 jam; saat app dibuka maks 1×/30 menit) + baca CTL/ATL/beban/zona dari intervals.icu + hitung Kesegaran % | FR-DAT-02, FR-DAT-04, BR-DAT-03, BR-DAT-04, EC-DAT-07 | § 4.1, § 5 | M | S1-01, S0-07 |
| S1-07 | `server/rules/hr-summary.ts` + uji dengan fixture stream ride nyata pemilik: detik bergerak, detik per zona, segmen di atas zona, `hr_quality` (`tidak_ada`/`rusak`/`ok`) | FR-DAT-05, BR-INS-01, EC-DAT-03 | § 3.3a | M | S1-03 |
| S1-08 | `POST /api/sync` (cooldown 5 menit `SYNC_COOLDOWN`, `SYNC_DAILY_LIMIT`) | FR-DAT-10, BR-DAT-01 | § 4.1, § 8.1 | S | S1-04, S1-06 |
| S1-10 | Komponen dasar `src/shared/ui` (tombol, kartu, badge label + ikon, `InfoTip` "?", banner status, field form, kerangka tata letak mobile-first) + `shared/config` (`ROUTES`, `EXTERNAL_URLS`) + `widgets/app-shell` (navigasi) | NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-USA-02, FR-DSB-03 | § 3.6, Pedoman FSD § 4, § 6 | M | S0-12 |

**Sprint goal check:** pemilik gowes, lalu tanpa menyentuh app baris `activity` muncul ≤20 menit (jendela polling) dengan `hr_quality` & detik per zona terisi; tekan "Sinkronkan sekarang" dua kali berturut → kedua kalinya 429 `SYNC_COOLDOWN`; aktivitas yang sama lewat webhook + polling tersimpan satu kali; `api_usage` hari itu < 90; `DESIGN.md` disetujui dan halaman contoh komponen `shared/ui` lolos `/impeccable audit` di 375 px & desktop.

### Sprint 2 — Onboarding & pagar program

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S2-01 | Tabel `wilayah` dari dataset kode wilayah yang dipakai BMKG (cek lisensi) + `GET /api/wilayah` + kelurahan terdekat sekota | FR-ONB-05, EC-ONB-02, BR-NTF-03 | § 4.2, § 8.6 | M | S0-04 |
| S2-02 | Layar onboarding 1–9 (kecuali skrining & hasil): bahasa ID, koneksi bisa dilewati, perangkat & sensor HR, profil + pantangan makanan, target, jadwal (jam gowes langkah 30 menit), disclaimer medis, panduan Add to Home Screen; `PUT /api/onboarding/step` simpan & lanjut | FR-ONB-02, FR-ONB-03, FR-ONB-04, FR-ONB-05, FR-ONB-07, FR-ONB-08, FR-ONB-11, FR-ONB-13, FR-ONB-16, BR-SAF-07, AC-ONB-01, EC-ONB-01, UF-01, NFR-USA-01 | § 3.2, § 8.6 | L | S0-06, S1-02, S1-10, S2-01 |
| S2-03 | Skrining (kuesioner draf pemilik, versi "1") + `POST /api/screening` + kunci program + `POST /api/safety/doctor-clearance` (buka kunci skrining & bendera merah sekaligus) | FR-ONB-06, BR-SAF-08, BR-PRG-12, AC-ONB-02, EC-SAF-02 | § 6.3, § 8.5, § 8.6 | M | S2-02 |
| S2-04 | `server/rules/program.ts`: `buildConstraints` (fase, minggu siklus, kalibrasi, beban maks dari ramp, hari & menit, ride panjang, sesi berat maks, prioritas Z2 turun berat), `validateWeek`, `fallbackWeek` + uji properti (fallback selalu lolos) | FR-PRG-02, FR-PRG-03, BR-PRG-01, BR-PRG-02, BR-PRG-03, BR-PRG-04, BR-PRG-09, BR-PRG-10, BR-PRG-11, BR-PRG-16, BR-PRG-17, AC-PRG-01, AC-PRG-02, EC-PRG-01, EC-PRG-02 | § 3.3c | L | S0-05 |
| S2-05 | Pengaturan: profil, jadwal, perangkat, target, bahasa, nada (default santai); perubahan berlaku minggu depan; `PUT …/profile` menyalin timezone; validasi `ride_time` | FR-ONB-12, BR-PRG-13, AC-ONB-04, EC-PRG-04, BR-NTF-03 | § 8.6 | M | S2-02 |

**Sprint goal check:** onboarding dari awal sampai layar jadwal ≤5 menit (diukur dengan stopwatch); tutup browser di tengah → lanjut dari layar terakhir; skrining dengan satu jawaban "ya" mengunci program dan checkbox izin dokter membukanya; uji properti `fallbackWeek` (≥1.000 kombinasi input acak) lulus `validateWeek`.

### Sprint 3 — AI program & Hari ini

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S3-01 | 9Router (API key resmi, hanya jaringan internal) + `server/ai` (SDK `openai` ke 9Router) + `scripts/ai-smoke.ts`; pilih model gratis yang lolos 3 uji, isi `ai.model.*` | NFR-CST-01, NFR-AIS-01 | § 0 (OQ-10), § 3.4 | M | S0-05 |
| S3-02 | AI program mingguan: konteks minimal, zod, `validateWeek`, ulang 1× → `fallbackWeek` + penjelasan template; penjelasan minggu & per sesi; job `weekly.plan` Minggu 19.00 lokal + `weekly_report` + `GET /api/reports/weekly/:weekStart` | FR-PRG-01, FR-PRG-04, BR-PRG-14, AC-PRG-03, NFR-AIS-01, NFR-PRV-02, BR-NTF-01, UF-05 | § 2.3, § 3.4, § 5, § 8.2 | L | S2-04, S3-01 |
| S3-03 | `POST /api/onboarding/complete`: titik awal (kalibrasi bila riwayat <4 minggu) + program pertama minggu parsial + layar hasil "kenapa programmu begini" | FR-ONB-09, FR-ONB-10, FR-PRG-11, AC-ONB-03 | § 3.3c, § 8.6 | M | S3-02, S2-03, S1-05 |
| S3-04 | Halaman Hari ini + `GET /api/today`: kondisi tubuh, sesi hari ini, slot cuaca (data di S6), status peringatan, tren Kebugaran/Kesegaran, beban minggu, daftar ride, link intervals.icu; memakai komponen `shared/ui` (S1-10) | FR-DSB-01, FR-DSB-02, FR-DSB-03, FR-DSB-04, AC-DAT-03, NFR-USA-02, NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-PRF-02 | § 1.3, § 8.2 | L | S1-06, S1-10, S3-03 |
| S3-05 | Check-in pagi 1 tap (segar/biasa/pegal/sakit) + `POST /api/checkin` | FR-DSB-05 | § 8.3 | S | S3-04 |

**Sprint goal check:** selesaikan onboarding → program minggu pertama tampil dengan penjelasan; matikan 9Router → program tetap tampil (fallback) dan lolos aturan; ubah CTL di fixture menjadi 0 → Kesegaran % tidak tampil; Hari ini dimuat ≤3 detik dengan throttling "Fast 4G" di DevTools.

### Sprint 4 — Fueling & sesi

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S4-01 | **OQ-08**: kurasi isi `fuel_item` (makanan lokal dari TKPI + produk olahraga dari label), dicek pemilik, masuk seed | FR-FUE-04, BR-FUE-03 | § 3.3e, § 12 | M | S0-04 |
| S4-02 | **OQ-06**: pemilik memutuskan tabel cairan & elektrolit (atau tetap tanpa angka ml); isi `fue.fluid_table` | BR-FUE-04, BR-FUE-07 | § 3.3e, § 12 | S | — |
| S4-03 | `server/rules/fueling.ts`: level Standar (batas inklusif), target g/jam & total, item dari stok yang lolos filter pantangan, jadwal per menit & per km (median 5 ride sejenis), cairan & elektrolit saat heat index ≥32°C, kondisi medis → saran umum + uji | FR-FUE-01, FR-FUE-06, FR-FUE-07, FR-FUE-08, FR-FUE-09, BR-FUE-01, BR-FUE-04, BR-FUE-05, BR-FUE-06, BR-FUE-07, AC-FUE-01, AC-FUE-02, AC-FUE-04, EC-FUE-01, EC-FUE-02 | § 3.3e | L | S4-01, S4-02 |
| S4-04 | Stok fueling saya: cari item, tambah item sendiri dari label, ganti dengan item sejenis berkarbo setara (`/api/fuel/items`, `/api/fuel/stock`) | FR-FUE-05 | § 8.6 | M | S4-01 |
| S4-05 | Kartu Sebelum ride `GET /api/sessions/:id`: jenis, durasi, rentang HR, rencana fueling, saran makan sebelum ride sesuai jam gowes, slot cuaca | FR-PRG-05, FR-FUE-02, UF-03 | § 8.2 | M | S4-03, S3-04 |
| S4-06 | Geser sesi (`POST /api/sessions/:id/move`) + ganti sesi → kartu aksi + `POST /api/action-cards/:id/decide` + kedaluwarsa kartu (48 jam / tanggal lewat) di `tick` | FR-PRG-06, FR-PRG-07, BR-PRG-07, BR-PRG-14, AC-PRG-05, UF-06 | § 6.3, § 8.2 | L | S3-02 |

**Sprint goal check:** sesi 45 menit → kartu hanya berisi minum; sesi 90 menit → ±30 g/jam dari stok pemilik dengan jadwal menit & km; profil vegetarian + alergi kacang → tidak ada item hewani/berkacang (uji); geser sesi berat ke hari setelah sesi berat lain → ditolak "dua sesi berat berurutan".

### Sprint 5 — Insight & push

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S5-01 | `server/rules/compliance.ts`: urutan keputusan MTB+pergelangan → HR rusak/tidak ada → zona (toleransi lonjakan, panas, blok inti sesi berat) + uji semua AC-INS | FR-INS-03, BR-INS-01, BR-INS-02, BR-INS-03, BR-INS-04, BR-INS-05, BR-INS-06, AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04, AC-INS-05, EC-INS-01, EC-DAT-03 | § 3.3b | L | S1-07 |
| S5-02 | Pencocokan aktivitas → sesi (semua ride di tanggal sesi dijumlahkan), ride bebas, aktivitas terlambat; `activity.process` menyimpan `session_assessment` sejak R0 | BR-PRG-15, FR-PRG-10, FR-DAT-09, EC-PRG-03, EC-DAT-05 | § 2.2, § 6.3 | M | S5-01, S3-02 |
| S5-03 | AI insight 7 bagian: konteks minimal, zod, validator (label = mesin aturan, tepat satu perbaikan, cek angka gizi), template fallback + `insight.write`; evaluasi fueling & saran recovery; ride bebas tanpa label; penanda keterbatasan data | FR-INS-01, FR-INS-02, FR-INS-06, FR-INS-07, FR-FUE-03, BR-INS-07, BR-INS-08, AC-INS-06, AC-FUE-03, AC-DAT-01, AC-DAT-02, NFR-REL-02, EC-INS-02, NFR-PRF-01, UF-04 | § 2.2, § 3.4, § 5, § 8.3 | L | S5-02, S4-03, S3-01 |
| S5-04 | Rasa ride 1 tap + `POST /api/insights/:id/rpe` → label dihitung ulang | FR-INS-04 | § 3.3b, § 8.3 | S | S5-03 |
| S5-05 | Web push: `public/sw.js`, `POST /api/push/subscribe`, tabel `notification` + kotak notifikasi, hapus langganan 404/410, izin notifikasi dari tap; push "Ulasan ride-mu siap" | FR-NTF-01, FR-NTF-02, FR-ONB-13, AC-NTF-01, EC-NTF-01 | § 4.3, § 8.6 | M | S0-09 |

**Sprint goal check:** ride nyata pemilik → push "Ulasan ride-mu siap" di HP (Android dan iPhone yang di-Add to Home Screen) ≤20 menit (mode polling); kartu insight 7 bagian dengan tepat satu poin perbaikan; matikan 9Router → kartu tetap menampilkan label & data dasar; isi rasa ride pada ride MTB → label berubah sesuai BR-INS-05.

### Sprint 6 — Adaptif harian, keselamatan, cuaca

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S6-01 | `server/rules/safety.ts` `evaluateDay` (4 sinyal, baseline 30 hari, 2 hari berturut, baris `safety_alert` harian, ≥3 hari, >7 hari → saran dokter) + uji | FR-SAF-01, FR-SAF-02, BR-SAF-01, BR-SAF-02, AC-SAF-01, AC-SAF-02, AC-SAF-04 | § 3.3d | M | S1-06 |
| S6-02 | Adapter BMKG (per adm4, cache 3 jam, gabung slot ≤24 jam) + Open-Meteo AQI (cache 1 jam) + heat index Rothfusz + heat index aktivitas (±3 jam) + atribusi "Sumber: BMKG" + gagal → "cuaca tidak tersedia" | FR-WEA-01, FR-WEA-02, FR-WEA-05, BR-INS-04, NFR-REL-03, EC-WEA-01 | § 3.3f, § 4.2 | L | S2-01 |
| S6-03 | `server/rules/adjust.ts` + `daily.morning` (tandai terlewat → geser sesi berat terlewat, ride bebas berat → ganti santai, keselamatan, usulan cuaca) + `safety.reevaluate` + peringatan di Hari ini (warna + ikon + teks) + "tetap jalankan sesi asli" untuk Kuning/Oranye | FR-PRG-08, BR-PRG-05, BR-PRG-06, BR-WEA-01, BR-WEA-02, BR-WEA-03, FR-WEA-03, FR-SAF-07, BR-SAF-04, AC-PRG-04, AC-PRG-06, AC-WEA-02, EC-SAF-01, EC-WEA-02, UF-02, NFR-ACC-02 | § 3.3d, § 3.3f, § 5, § 8.5 | L | S6-01, S6-02, S5-02, S4-06 |
| S6-04 | `weather.evening` (`wea.evening_notify_time`, OQ-19) + push cuaca malam & pagi (template tanpa AI) | FR-WEA-04, AC-WEA-01, UF-10 | § 5 | S | S6-03, S5-05 |
| S6-05 | Mode jeda & lanjut (`/api/pause`, `/api/pause/resume`): sesi `dibatalkan`, minggu tidak maju, beban lanjut 80/60/50% | FR-PRG-09, BR-PRG-08 | § 3.3c, § 6.3, § 8.2 | M | S3-02 |
| S6-06 | Check-in "sakit" → Istirahat via `safety.reevaluate`; aturan sakit di penyesuaian harian | BR-SAF-02, BR-SAF-05, FR-SAF-06 | § 5 | S | S6-03, S3-05 |
| S6-07 | `inactivity.check` 10.00 (≥5 hari, bukan jeda, ulang tiap 3 hari) | BR-NTF-02, BR-NTF-04 | § 5 | S | S5-05 |

**Sprint goal check:** fixture resting HR +6 bpm 2 hari → pagi tampil "Perhatian" dengan ikon + teks dan sesi diringankan, tombol "tetap jalankan sesi asli" berfungsi; sesi Tempo Selasa terlewat → Rabu pagi pindah ke Kamis; prakiraan petir (fixture) → notifikasi malam berisi usulan; putuskan jaringan ke BMKG → Hari ini tetap tampil dengan "cuaca tidak tersedia".

### Sprint 7 — Chat, memori, kualitas

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S7-01 | `POST /api/chat` SSE + `GET /api/chat/messages`: konteks data (aktivitas, metrik, program, memori, cuaca, stok), prompt sistem (cakupan, tanpa diagnosis, tanpa angka gizi, nada, bahasa, disclaimer kesehatan), data eksternal dibungkus sebagai data | FR-CHT-01, FR-CHT-02, FR-CHT-07, FR-CHT-08, BR-CHT-01, BR-CHT-04, BR-CHT-06, FR-SAF-05, BR-SAF-07, AC-CHT-03, NFR-PRF-03, NFR-PRV-02 | § 2.4, § 3.4, § 8.4 | L | S3-01, S6-03 |
| S7-02 | `detectRedFlag` sebelum LLM (daftar `saf.red_flag_terms`) + `POST /api/safety/red-flag` + layar 112 & 119 + kunci program, tanpa opsi abaikan | FR-SAF-03, BR-SAF-03, BR-PRG-12, AC-SAF-03, EC-CHT-02, UF-09 | § 3.3d, § 8.4, § 8.5 | M | S7-01, S2-03 |
| S7-03 | Tool chat (hanya mengusulkan): geser, ganti, jeda, lanjut, lapor nyeri → validasi mesin aturan sebelum kartu dibuat; permintaan yang melanggar ditolak + alternatif valid; alur tanya-jawab nyeri/cedera | FR-CHT-03, BR-CHT-02, FR-SAF-04, BR-SAF-06, AC-CHT-01, EC-CHT-01, UF-07, UF-08 | § 2.4, § 3.4 | L | S7-01, S4-06, S6-05 |
| S7-04 | Memori: tool `save_memory`, halaman "Yang coach ingat tentang kamu" (lihat, koreksi, hapus = soft delete, tidak dipakai lagi) | FR-CHT-04, FR-CHT-05, BR-CHT-05, AC-CHT-02 | § 3.4, § 8.4 | M | S7-01 |
| S7-05 | Tombol "Tanya coach soal ride ini" (chat dengan `contextActivityId`) | FR-INS-05 | § 8.4 | S | S7-01, S5-03 |
| S7-06 | 👍/👎 + alasan pada insight & jawaban chat (`POST /api/ratings`) + halaman ringkasan metrik sukses (`GET /api/metrics/summary`) | FR-QLT-01, FR-QLT-02, AC-QLT-01 | § 8.3, § 9.4 | M | S5-03, S7-01 |

**Sprint goal check:** "besok lembur, geser sesi" → kartu aksi, program berubah hanya setelah "Setuju"; "dada sakit saat nanjak tadi" → layar bendera merah + 112/119, program terkunci, LLM tidak dipanggil (cek log); hapus memori "cedera lutut kiri" → chat berikutnya tidak menyebutnya; tanya resep rendang → ditolak sopan; 👎 "tidak aman" muncul di ringkasan metrik.

### Sprint 8 — Pengerasan & rilis R0

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| S8-01 | Usulan zona HR (`server/rules/zones.ts`): HR maks baru > pengaturan + 3 bpm, HR ok, bukan MTB+pergelangan → kartu `zona`; Setuju → tulis ke intervals.icu (V-06); Tolak → tidak berubah | FR-DAT-06, AC-DAT-04 | § 3.3g, § 8.2 | M | S5-02, S4-06 |
| S8-02 | Regresi: jalankan semua AC R0 (otomatis + skenario manual tercatat); cek angka T3 tidak ditanam di kode; cek pemakaian request intervals.icu 1 minggu < 90/hari | NFR-API-01, NFR-MNT-01, NFR-MNT-02 | § 4.1, § 13 | M | S8-01, S7-06 |
| S8-03 | Verifikasi NFR: Hari ini ≤3 detik (Fast 4G), chat mulai ≤5 detik, insight ≤5/20 menit; kontras WCAG AA, non-warna, target sentuh 44 px; Android Chrome, iOS Safari ≥16.4 (push), desktop; onboarding ±5 menit | NFR-PRF-01, NFR-PRF-02, NFR-PRF-03, NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-CMP-01, NFR-USA-01, NFR-USA-02 | § 9.4, § 11 | M | S8-02 |
| S8-04 | Keamanan: uji RLS semua tabel, token terenkripsi, cek `Origin` non-GET, rahasia di `.env` (chmod 600), hardening server, dashboard 9Router tidak terekspos, uji kolom terlarang tidak terkirim ke LLM | NFR-SEC-01, NFR-SEC-02, NFR-PRV-02, NFR-AIS-01 | § 10 | M | S8-02 |
| S8-05 | Backup `pg_dump -Fc` harian terenkripsi (`age`), simpan 7 hari + salinan di luar VPS; **uji pemulihan** ke database kosong | NFR-REL-04 | § 9.3 | M | S0-09 |
| S8-06 | Jalankan `audit-implementation` (kode vs PRD/arsitektur R0), `/code-audit --full`, dan `/impeccable audit` seluruh layar R0; perbaiki temuan | FR-QLT-02 (G1–G4 terukur) | § 13 | M | S8-02, S8-03, S8-04 |
| S8-07 | Rilis R0: pemilik menjalankan onboarding nyata di produksi; masa uji 8 minggu dimulai | UF-01 | § 9.1 | S | S8-06 |

**Sprint goal check:** semua AC R0 tercatat lulus di checklist; ~~restore backup kemarin ke database kosong berhasil dan app berjalan di atasnya~~ (ditunda ke sebelum R1, keputusan pemilik 2026-12-24); laporan `audit-implementation` tanpa temuan Kritis; pemilik selesai onboarding di produksi.

### Masa uji R0 (8 minggu, bukan sprint pengembangan)

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada |
|---|---|---|---|---|---|
| UJ-01 | Pakai harian; catat bug & ketidakcocokan; perbaikan didahulukan dari pekerjaan R1 | G1, G2, G3 | § 9.4 | — | S8-07 |
| UJ-02 | **OQ-13**: kalibrasi mingguan angka T3 lewat `config_value` (ambang kepatuhan, toleransi, ramp, sinyal keselamatan, definisi ride berat, kalibrasi); catat setiap perubahan | NFR-MNT-02 | § 3.3, § 7 (005) | — | S8-07 |
| UJ-03 | Minggu ke-8: ukur G1–G4 dari ringkasan metrik; putuskan R1 dibuka untuk teman atau R0 diperpanjang | FR-QLT-02 | § 9.4 | S | UJ-01 |
| UJ-04 | Setelah UJ-03: tinjau semua angka sementara R1 dengan data R0 (`gam.tier_xp`, `gam.xp`, `fue.trained_unlock`, `evt.taper_days_by_ctl`, dan angka T3 lain yang dipakai R1); ubah lewat `config_value` dan catat alasannya. Tier yang sudah dicapai tidak turun (BR-GAM-04) | NFR-MNT-02, BR-GAM-04, BR-GAM-05, BR-FUE-02, BR-EVT-03 | § 7 | S | UJ-03, R1-13a, R1-15a, R1-19a |

### R1 — garis besar

Task R1 dirinci (dipecah per task S-ukuran) di revisi sprint plan sebelum sprint R1 masing-masing dimulai. Estimasi di sini kasar.

**Angka sementara.** `gam.tier_xp`, `fue.trained_unlock`, dan `evt.taper_days_by_ctl` diisi angka awal berlabel T3 di `config_value`, dengan dasar tertulis (BR terkait dan sumber). Angkanya diusulkan ke pemilik saat sprint yang memakainya dirinci: R1-13a di R1-B, R1-15a di R1-C, R1-19a di R1-D. `fue.trained_unlock` menyangkut keselamatan, jadi dipilih yang konservatif. Semuanya ditinjau di UJ-04.

**R1-A — Gerbang & klub**

Dirinci per task S pada 2026-12-25. Kolom terakhir: bisa selesai tanpa pemilik?

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada | Tanpa pemilik |
|---|---|---|---|---|---|---|
| R1-01a | Backup harian: `docker/backup.sh` (`pg_dump` → `age` → 7 hari → `rclone` ke luar VPS) + langkah pasang dan uji pemulihan | NFR-REL-04 | § 9.3 | S | — | ya |
| R1-01b | Staging: compose project kedua dengan DB, domain, port, dan tag image sendiri; menyala hanya saat dipakai | NFR-REL-04 | § 9.1 | S | — | ya |
| R1-01c | Pasang backup di VPS dan **uji pemulihan** dari berkas asli; pasang staging | NFR-REL-04 | § 9.1, § 9.3 | S | R1-01a, R1-01b | **tidak**: akses VPS dan tempat simpan |
| R1-02a | Hitungan biaya dari `ai_call` × harga (`server/rules/ai-cost.ts`), anggaran per pengguna, `ai.cost_report` tanggal 1 | NFR-CST-01 | § 3.4, § 5 | S | — | ya |
| R1-02b | Bandingkan model berbayar yang tidak melatih dari data ([pilihan-model-ai.md](pilihan-model-ai.md)) | NFR-PRV-01, NFR-CST-01 | § 3.4 | S | — | ya |
| R1-02c | Pasang model terpilih: kunci dimasukkan pemilik, combo tanpa cadangan gratis, `ai-smoke`, isi `ai.model.*` dan harga | NFR-PRV-01, NFR-CST-01 | § 3.4 | S | R1-02b | **tidak**: pilihan, pembayaran, kunci |
| R1-03a | Persetujuan eksplisit `/persetujuan` + gerbang di halaman dan API; versi kebijakan | FR-ONB-14, NFR-PRV-01 | § 8.6, § 10.1 | S | R1-06a | ya (brief disetujui) |
| R1-03b | Kebijakan privasi: data, hak, penyimpanan, hapus akun; nama produk PACEY (OQ-02) | FR-ONB-14, NFR-PRV-01 | § 10.1 | S | R1-08b | ya |
| R1-03c | Bagian penyedia AI di `/privasi` sesuai model terpilih; naikkan `POLICY_VERSION` | NFR-PRV-01 | § 10.1 | S | R1-02c | **tidak**: menunggu R1-02c |
| R1-04a | **OQ-09**: bahan tinjauan dokter ([skrining-tinjauan-dokter.md](../requirement/skrining-tinjauan-dokter.md)) | BR-SAF-08 | § 12 | S | — | ya |
| R1-04b | Terapkan hasil tinjauan: kuesioner versi "2" | BR-SAF-08 | § 12 | S | R1-04a | **tidak**: dokter |
| R1-05 | OAuth wajib untuk pengguna baru; API key hanya admin selama OAuth belum dipasang (pemilik sudah pindah ke OAuth) | FR-DAT-01, C1 | § 4.1 | S | S0-02 | ya |
| R1-06a | Migrasi 006: `invite`, `privacy_consent`, `account_deletion`, status `nonaktif`, RLS + uji isolasi | FR-ADM-01, BR-ADM-01 | § 7 (006) | S | — | ya |
| R1-06b | Undangan: `POST /api/admin/invites`, `/undangan/:code`, terima dalam satu transaksi, berlaku 7 hari | FR-ADM-01, FR-ONB-01, BR-ADM-01, BR-ADM-06, EC-ADM-01, EC-ADM-02, UF-11 | § 8.7 | S | R1-06a | ya (brief disetujui) |
| R1-07a | Daftar pengguna admin tanpa data kesehatan (`admin_list_users()`) | FR-ADM-02, BR-ADM-02, AC-ADM-02 | § 8.7, § 10.1 | S | R1-06a | ya |
| R1-07b | Nonaktifkan dan aktifkan akun (**OQ-18**, ditutup 2026-12-25): sesi berakhir, job berhenti, data tetap | FR-ADM-06, BR-ADM-05, AC-ADM-03 | § 8.7, § 10.1 | S | R1-07a | ya |
| R1-08a | Putuskan koneksi: token dihapus dan izin OAuth dicabut | FR-ADM-04, FR-DAT-08 | § 8.1 | S | R1-05 | ya |
| R1-08b | Hapus akun sendiri + `retention.daily` menghapus datanya (≤30 hari) | FR-ADM-03, BR-ADM-03, AC-ADM-01, UF-13 | § 5, § 8.7 | S | R1-06a | ya |
| R1-08c | Obrolan >12 bulan diringkas menjadi ingatan lalu dihapus | BR-ADM-04 | § 5 | S | R1-08b | ya |

**R1-B — Pengalaman klub**

Dirinci per task S pada 2026-12-25. Brief: [pengalaman-klub.md](../design/briefs/pengalaman-klub.md).

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada | Tanpa pemilik |
|---|---|---|---|---|---|---|
| R1-09a | Fondasi dua bahasa: kamus Inggris berkunci teks Indonesia, bahasa dari `athlete.language` (cookie sebelum login), pilihan di Masuk, Undangan, Persetujuan, onboarding, dan Pengaturan | FR-ONB-02 | § 3.2, § 8.6 | S | R1-06a | ya (brief disetujui) |
| R1-09b | Semua layar, tanggal, dan angka dalam bahasa Inggris; uji bahwa tidak ada teks tanpa terjemahan | FR-ONB-02 | § 3.2 | S | R1-09a | ya |
| R1-09c | Teks dari server dalam bahasa Inggris: galat API, mesin aturan, notifikasi, cuaca | FR-ONB-02 | § 3.2, § 8 | S | R1-09a | ya |
| R1-09d | Coach, ulasan ride, dan penjelasan program dalam bahasa Inggris, dengan pemeriksa kalimat yang setara | FR-ONB-02, BR-CHT-04, BR-FUE-03 | § 3.4 | S | R1-09c | ya |
| R1-09e | Istilah gejala darurat bahasa Inggris | BR-SAF-03, FR-ONB-02 | § 3.3d | S | — | **tidak**: daftar disetujui pemilik |
| R1-10a | Pilihan nada Formal dan Tegas di Pengaturan dan prompt | FR-CHT-08 | § 3.4, § 8.6 | S | R1-06a | ya (brief disetujui) |
| R1-10b | Isi saran setara di semua nada: uji otomatis bahwa hanya instruksi gaya yang berbeda, dan `ai-smoke` per nada | BR-CHT-06 | § 3.4 | S | R1-10a | ya |
| R1-11a | Kuota harian di server: hitung, tolak 429 dengan waktu reset, gejala darurat tetap diproses | FR-CHT-06, BR-CHT-03, AC-CHT-04 | § 3.4, § 8.4 | S | R1-02a | ya |
| R1-11b | Penghitung sisa dan keadaan habis di Coach | FR-CHT-06, AC-CHT-04 | § 8.4 | S | R1-11a | ya (brief disetujui) |
| R1-12a | Migrasi 007 `upload` + RLS + uji isolasi; `POST /api/uploads`: jenis, ukuran, SHA-256, teruskan ke intervals.icu; izin `ACTIVITY:WRITE` | FR-DAT-07 | § 4.1, § 7, § 8.1 | S | R1-05 | ya |
| R1-12b | Layar Unggah ride | FR-DAT-07, UF-15 | § 8.1 | S | R1-12a | ya (brief disetujui) |
| R1-12c | **V-07**: unggah file asli ke intervals.icu lewat OAuth, cek ride masuk dan file sama tidak ganda | FR-DAT-07, UF-15 | § 4.1 | S | R1-12b | **tidak**: akun intervals.icu pemilik |
| R1-13a | `fue.trained_unlock` di `config_value`; rencana ≤90 g/jam hanya untuk ride >150 menit dengan sumber fruktosa | FR-FUE-06, BR-FUE-02 | § 3.3e, § 7 | S | R1-06a | **tidak**: angka disetujui pemilik |
| R1-13b | Usulan naik ke Terlatih, persetujuan pengguna, dan kembali ke Standar | FR-FUE-06, BR-FUE-02 | § 3.3e, § 6.3 | S | R1-13a | ya (brief disetujui) |

**R1-C — Gamifikasi**

Dirinci per task S pada 2026-12-25. Brief: [progres.md](../design/briefs/progres.md).

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada | Tanpa pemilik |
|---|---|---|---|---|---|---|
| R1-14a | Migrasi 008: `xp_ledger`, `avatar_state`, `mission`, `badge`, angka `gam.*` di `config_value`, RLS + uji isolasi | FR-GAM-01, FR-GAM-06, BR-GAM-04 | § 7 (008) | S | R1-06a | ya |
| R1-14b | `server/rules/xp.ts`: daftar XP dari riwayat (sesi, istirahat, ride bebas, check-in, minggu penuh) | FR-GAM-01, BR-GAM-01, BR-GAM-02, BR-GAM-03, BR-GAM-06, AC-GAM-02 | § 3.3h | S | R1-14a | ya |
| R1-14c | `progress.sync`: ledger disamakan dengan riwayat sejak program pertama; hitung mundur dan koreksi memakai fungsi yang sama | FR-GAM-01, FR-GAM-06, AC-GAM-01, EC-GAM-01 | § 3.3h, § 5 | S | R1-14b | ya |
| R1-15a | Ambang tier sementara `gam.tier_xp` (T3); tier naik otomatis dan tidak turun; notifikasi naik tier | FR-GAM-02, BR-GAM-04, BR-GAM-05, AC-GAM-03 | § 3.3h | S | R1-14c | **tidak**: angka disetujui pemilik |
| R1-15b | **OQ-17** gambar avatar 6 tier × 2 gender | FR-GAM-02 | § 3.2 | S | — | **tidak**: sumber gambar dipilih pemilik |
| R1-15c | Layar Progres: avatar, XP, naik tier, cara XP dihitung, ubah avatar; kartu di Hari ini; avatar tier 1 di hasil onboarding | FR-GAM-01, FR-GAM-02, FR-ONB-10, UF-14, AC-GAM-03 | § 3.2, § 8.7 | S | R1-15a, R1-15b | ya (brief disetujui) |
| R1-16a | `server/rules/mission.ts`: 2 misi program + 1 bonus yang lolos pagar; target ikut turun saat sesi dibatalkan karena keselamatan | FR-GAM-03, BR-GAM-07 | § 3.3h | S | R1-14a | ya |
| R1-16b | Misi dibuat Senin 00.00 waktu lokal, minggu lalu ditutup; daftar misi di layar Progres | FR-GAM-03 | § 5 | S | R1-16a, R1-15c | ya (brief disetujui) |
| R1-17a | Lencana: aturan, penyimpanan, daftar di layar Progres (lencana event di R1-21) | FR-GAM-04 | § 3.3h | S | R1-14c, R1-15c | ya (brief disetujui) |
| R1-17b | `server/rules/proof.ts`: bukti progres dengan syarat data ≥4 minggu dan label perkiraan; tampil di Progres dan saat naik tier | FR-GAM-05, BR-GAM-08, BR-GAM-09, UF-14 | § 3.3h | S | R1-15c | ya (brief disetujui) |
| R1-17c | Rapor bulanan `/rapor/[bulan]` + `progress.monthly` tanggal 1, 08.00 waktu lokal | FR-GAM-05, BR-GAM-08, BR-GAM-09, UF-14 | § 5, § 8.7 | S | R1-17b | ya (brief disetujui) |

**R1-D — Event**

Dirinci per task S pada 2026-12-25. Brief: [event.md](../design/briefs/event.md).

| ID | Deskripsi | Ref PRD | Ref arsitektur | Est | Bergantung pada | Tanpa pemilik |
|---|---|---|---|---|---|---|
| R1-18a | Migrasi 009: tabel `event`, angka `evt.*`, RLS + uji isolasi | FR-EVT-01, FR-EVT-03, BR-EVT-01 | § 7 (009) | S | R1-06a | ya (angka disetujui) |
| R1-18b | `server/rules/event.ts`: perkiraan lama dan beban event, cek kesiapan, jarak dan tanggal yang realistis | FR-EVT-02, BR-EVT-04, AC-EVT-01 | § 3.3i | S | R1-18a | ya |
| R1-18c | API event: tambah, ubah, batalkan, pilih opsi; satu event utama; susun ulang bila menyentuh minggu ini; target "Persiapan event" | FR-EVT-01, FR-EVT-03, BR-EVT-01, BR-EVT-04, FR-ONB-07 | § 8.7 | S | R1-18b, R1-19b | ya |
| R1-18d | Slice untuk halaman event tanpa melewati batas 20 slice Steiger | — | § 3.2 | S | — | **tidak**: keputusan pemilik |
| R1-18e | Layar `/event` dan `/event/[id]`: daftar, formulir, kesiapan dengan 3 opsi; kartu di Hari ini | FR-EVT-01, FR-EVT-02, FR-EVT-03, UF-12, AC-EVT-01 | § 8.7 | S | R1-18c, R1-18d | ya (brief disetujui) |
| R1-18f | Tool chat `propose_event` dan kartu persetujuannya; event di konteks chat dan `/privasi` | FR-CHT-03, FR-EVT-01, BR-CHT-02 | § 3.4 | S | R1-18c | ya |
| R1-19a | Angka sementara `evt.taper_days_by_ctl` dan `evt.*` lain (T3) | BR-EVT-03, NFR-MNT-02 | § 7 (009) | S | — | **tidak**: angka disetujui pemilik |
| R1-19b | Fase puncak dan taper di pagar program, dihitung mundur dari event utama | FR-EVT-04, BR-EVT-03 | § 3.3c | S | R1-18a, R1-19a | ya |
| R1-19c | Taper mini event latihan; hari event tidak menerima sesi (susun, geser, sesi terlewat, cuaca) | BR-EVT-02, FR-EVT-03 | § 3.3c | S | R1-19b | ya |
| R1-20a | `server/rules/race-plan.ts`: pacing HR per bagian, fueling per km, checklist, cuaca; tersedia sejak H-3 | FR-EVT-05, BR-EVT-05, AC-EVT-02 | § 3.3i | S | R1-18c | ya |
| R1-20b | Carb loading menurut level; kondisi medis tanpa angka | FR-EVT-07, BR-EVT-06 | § 3.3i | S | R1-20a | ya (angka disetujui) |
| R1-20c | GPX: jarak, elevasi, tanjakan, water station; koordinat tidak disimpan | FR-EVT-08 | § 8.7 | S | R1-18a | ya |
| R1-20d | Tampilan Rencana hari H dan profil tanjakan | FR-EVT-05, FR-EVT-07, FR-EVT-08, AC-EVT-02 | § 8.7 | S | R1-18e, R1-20a, R1-20b, R1-20c | ya (brief disetujui) |
| R1-21a | Analisa event: hasil dibanding perkiraan, pacing, tautan ulasan ride | FR-EVT-06 | § 3.3i | S | R1-20d | ya (brief disetujui) |
| R1-21b | Minggu pemulihan setelah event utama | FR-EVT-06 | § 3.3c | S | R1-19b | ya |
| R1-21c | Lencana "Event selesai" | FR-EVT-06, FR-GAM-04 | § 3.3h | S | R1-18a, R1-17a | ya |
| R1-22a | Regresi R1 tanpa rilis: `audit-implementation`, `/code-audit --full`, daftar yang menunggu pemilik | FR-ADM-02 | § 9.1 | S | R1-21c | ya |
| R1-22b | Rilis R1 ke teman; ukur G5 4 minggu setelah onboarding mereka | FR-ADM-02 | § 9.1 | S | R1-22a, R1-01c, R1-02c, R1-03c, R1-04b, R1-12c | **tidak**: gabung ke `dev`, VPS, dan undangan |

## 6. Backlog — sengaja tidak dijadwalkan

| Item | Alasan |
|---|---|
| FR-ONB-15, BR-SAF-09 (pengguna <18 + izin wali), OQ-14 | Rilis R2; butuh revisi PRD R2 + konsultasi hukum |
| FR-ADM-05 (pendaftaran bebas & pembayaran) | Rilis R2; didetailkan di revisi PRD R2 |
| OQ-15 (konsultasi hukum UU PDP), OQ-16 (izin komersial BMKG / Open-Meteo) | Gerbang R2 |
| Rincian per task R1 | Sengaja garis besar; dirinci sebelum tiap sprint R1, termasuk usulan angka sementaranya |

Tidak ada FR Should/Could R0 yang ditunda: FR-ONB-11 (Should) ada di S2-02, FR-QLT-02 (Should) di S7-06, FR-EVT-08 (Should, R1) di R1-20c.

## 7. Matriks keterlacakan

**Metode (diverifikasi programatik, bukan dibaca sekilas).** Skrip di bawah (tersimpan di `scripts/plan/trace.sh`, jalankan `bash scripts/plan/trace.sh docs/shared/requirement/prd.md docs/shared/plan/sprint-plan.md`) mengekstrak semua ID dari PRD dengan dua pola `(FR|BR|NFR|AC|EC)-<MODUL>-<nomor>` dan `(UF|OQ)-<nomor>`, mengekstrak ID dari dokumen ini (bentuk ringkas `X-01/02` dan `X-01…03` diekspansi dulu), lalu membandingkan keduanya. Dijalankan dari root repo:

```bash
export LC_ALL=C.UTF-8
ids() {
  grep -oE '((FR|BR|NFR|AC|EC)-[A-Z]+|UF|OQ)-[0-9]+((/|…)[0-9]+)*' "$1" |
  awk '{
    m = match($0, /-[0-9]+((\/|…)[0-9]+)*$/); base = substr($0, 1, RSTART); rest = substr($0, RSTART+1)
    if (index(rest, "…")) { split(rest, r, "…"); for (i = r[1]+0; i <= r[2]+0; i++) printf "%s%02d\n", base, i }
    else { n = split(rest, p, "/"); for (i = 1; i <= n; i++) printf "%s%02d\n", base, p[i]+0 }
  }' | sort -u
}
echo "PRD IDs: $(ids docs/shared/requirement/prd.md | wc -l)"
comm -23 <(ids docs/shared/requirement/prd.md) <(ids docs/shared/plan/sprint-plan.md)
```

**Hasil (2026-12-25):** PRD berisi **310 ID**; semuanya ditemukan di dokumen ini (keluaran `comm` kosong). Kontrol skrip: ekspansi `BR-SAF-01…03` dan `FR-AUTH-02/05` diuji menghasilkan ID individual, dan menghapus `BR-PRG-17` dari salinan dokumen membuat ID itu muncul di keluaran — jadi hasil kosong bukan karena skrip gagal mencocokkan.

Catatan cakupan: cek ini membuktikan **setiap ID disebut** di dokumen ini, bukan bahwa penyebutannya di task yang tepat. Penempatan per task diperiksa manual saat menyusun; `audit-docs-consistency` dapat dijalankan untuk pemeriksaan independen. Kategori ID yang tidak punya task pengembangan sendiri:

| Kategori | ID | Penanganan |
|---|---|---|
| (b) Backlog sengaja (§ 6) | FR-ONB-15, FR-ADM-05, BR-SAF-09, OQ-14, OQ-15, OQ-16 | R2 |
| (c) OQ selesai di PRD (tidak ada pekerjaan) | OQ-01, OQ-03, OQ-04, OQ-05, OQ-07, OQ-10, OQ-11, OQ-12 | Keputusan sudah tertanam di task terkait (S8-01, S2-04, S6-05, S1-06, S3-01, S0-03) |
| (c) OQ terbuka yang menjadi task | OQ-06 → S4-02, OQ-08 → S4-01, OQ-13 → UJ-02 dan UJ-04, OQ-19 → S6-04 (selesai: 19.30), OQ-02 → R1-03, OQ-09 → R1-04, OQ-17 → R1-15b (selesai: gambar AI), OQ-18 → R1-07b (selesai: admin bisa menonaktifkan) | Task keputusan |
| (c) NFR lintas task | Lihat § 3.3 | Diterapkan per task, diverifikasi final di S8-02…S8-04 |

## 8. Risiko & jalur kritis

**Jalur kritis R0:** S0-03 → S0-04 → S1-01 → S1-03 → S1-07 → S5-01 → S5-02 → S5-03 (insight) dan S2-04 → S3-02 (program) → S4-06 → S6-03 → S7-01 → S7-03 → S8. Sprint 0 dan Sprint 1 adalah fondasi semua sprint berikutnya; **urutan sprint tidak boleh dilompati**.

| Risiko / pemblokir | Dampak | Mitigasi | Task |
|---|---|---|---|
| ASM-01 gagal (ride perangkat pemilik tidak masuk intervals.icu dengan HR) | Build R0 ditahan | Diuji di hari pertama S0 | S0-01 |
| Nama field/endpoint intervals.icu beda dari asumsi (V-01…V-07) | Rework adapter | Verifikasi sebelum menulis klien; semua panggilan lewat `client.ts` | S0-08 |
| OAuth app belum disetujui | Webhook belum bisa dipakai; R1 tertunda | R0 berjalan dengan API key + polling; OAuth dikodekan di S1-02 dan diuji saat disetujui | S0-02, S1-02, R1-05 |
| OQ-08 tabel gizi belum dikurasi | Fueling tanpa item terkurasi | Task tersendiri di awal S4 | S4-01 |
| OQ-06 tabel cairan belum diputuskan | Saran cairan tanpa angka ml | Diizinkan arsitektur (§ 3.3e); keputusan di S4-02 | S4-02 |
| Model gratis tidak stabil / limit harian / tool calling lemah | Insight & chat tertunda, kualitas G2 turun | `ai-smoke` wajib lolos; fallback template; detektor bendera merah tanpa LLM; ganti model lewat config | S3-01, S5-03, S7-02 |
| Batas 100 request/hari terlampaui saat polling | Data terlambat | Anggaran 90 + prioritas aktivitas baru; dipantau di regresi | S1-01, S8-02 |
| Dataset kode wilayah tidak cocok dengan BMKG | Cuaca gagal | Kelurahan terdekat sekota; cek lisensi dataset | S2-01, S6-02 |
| Angka T3 awal tidak cocok | Program/penilaian terasa salah | Semua di `config_value`; kalibrasi mingguan saat uji | UJ-02 |
| Estimasi AI-assisted terlalu optimis | Jadwal mundur | Kalibrasi velocity di retro S0; Gantt = perkiraan | Semua |
| Angka sementara R1 (`gam.tier_xp`, `fue.trained_unlock`, `evt.taper_days_by_ctl`) belum teruji dengan data R0 | Tier, fueling Terlatih, atau taper terasa salah; fueling terlalu tinggi mengganggu perut | Dasar tertulis per angka, `fue.trained_unlock` konservatif, semua di `config_value`, ditinjau setelah UJ-03 | R1-13a, R1-15a, R1-19a, UJ-04 |
| FSD baru bagi pembangun; batas layer kadang ambigu (mis. logika di `features` vs `entities`) | Pelambatan & refactor | Peta slice awal di Pedoman FSD § 4; Steiger + `/audit-arch` memberi umpan balik seketika; ubah peta slice di task yang sama bila perlu | S0-10, semua task UI |
| Steiger berstatus beta; aturan/konfigurasi dapat berubah | Gerbang CI tiba-tiba gagal | Versi di-*pin*; naik versi lewat task tersendiri | S0-10 |
| Gerbang `/code-audit` & `/impeccable audit` bergantung penilaian AI (bisa berbeda antar-run) | Gerbang tidak konsisten | Kriteria yang dapat dicek mesin sudah ditegakkan ESLint/Steiger; temuan audit wajib berbukti `File:Line`; WARNING yang ditolak dicatat alasannya | D7, D8 |
