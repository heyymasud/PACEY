---
title: Arsitektur — AI Cycling Coach
domain: shared
type: guideline
---

# Dokumen Arsitektur — AI Cycling Coach (nama kerja)

| | |
|---|---|
| Versi dokumen | 1.27 |
| Tanggal | 2026-12-21 |
| Status | Disetujui pemilik (2026-12-21) |
| Referensi PRD | [PRD](../requirement/prd.md) |
| Cakupan desain | Detail penuh untuk **R0**; komponen **R1** dirancang (skema & kontrak) dan ditandai `R1`; **R2** hanya pemicu & catatan |

**Changelog**

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.27 | 2027-01-01 | Minuman berkarbo dipisah dari jadwal makan: `carbs.drink` di rencana fueling (§ 3.3e, § 8.2) |
| 1.26 | 2027-01-01 | Ride dijeda dengan jam yang bergeser: `server/rules/pause-shift.ts` (§ 3.3a), `activity.source_moving_time_s` dan config `hr.shift_*` di migrasi 012 (§ 6, § 7) |
| 1.25 | 2026-12-29 | Ulasan ride dipilih mesin aturan, tanpa AI: `server/rules/review*.ts`, `server/insight/review.ts`, `insight.status` `siap`, `insight.write` tanpa percobaan ulang (§ 2.2, § 3.4, § 5); migrasi 011: `bike`, `activity.bike_id`, `activity.heavy_cause`, config `ins.review` (§ 6); API sepeda dan sebab (§ 8.3) |
| 1.24 | 2026-12-29 | Rekaman detak `rusak` ditampilkan dan diceritakan, tidak dinilai: `readRecording` (§ 3.3a), `rekaman_detak` di prompt, `ride.recording` dan `ride.zones` di API insight, `hrNote` di ride terakhir (§ 8.3), `activity.chart` mencakup ride `rusak` (§ 5) |
| 1.23 | 2026-12-26 | Webhook ride baru memakai `ACTIVITY_UPLOADED`, diproses setelah 90 detik; `ACTIVITY_ANALYZED` hanya untuk ride yang dihitung ulang (§ 2.2, § 4.1) |
| 1.22 | 2026-12-25 | Sprint R1-D seperti dibangun: event, kesiapan, taper, rencana hari H, GPX, pemulihan, lencana event, `009_r1d.sql` (§ 3.2, § 3.3c, § 3.3i, § 3.4, § 6, § 7, § 8.7). Satu `GET /api/events/:id` menggantikan rancangan endpoint kesiapan dan rencana hari H |
| 1.21 | 2026-12-25 | Sprint R1-C seperti dibangun: XP dihitung ulang dari riwayat (`server/progress`), avatar SVG, misi, lencana, bukti progres, rapor bulanan, `008_r1c.sql` (§ 3.2, § 3.3h, § 5, § 6.2, § 7, § 8.7). `xp.backfill` dan `mission.reset` digabung menjadi `progress.sync` |
| 1.20 | 2026-12-25 | Sprint R1-B seperti dibangun: dua bahasa (`server/i18n`, `shared/i18n`, `shared/i18n-rsc`), nada coach, kuota chat sebagai event SSE, unggah FIT/GPX, level Terlatih, istilah gejala darurat bahasa Inggris, dan `007_r1b.sql` (§ 3.2, § 4.1, § 7, § 8.1, § 8.4, § 8.6) |
| 1.19 | 2026-12-25 | R1 dibangun tanpa menunggu uji R0 (PRD 1.15): `gam.tier_xp`, `fue.trained_unlock`, `evt.taper_days_by_ctl` diisi angka sementara T3 oleh migrasi sprint yang memakainya (§ 7) |
| 1.18 | 2026-12-25 | Sprint R1-A seperti dibangun: `006_r1.sql` hanya berisi undangan, persetujuan, admin, dan penghapusan (tabel gamifikasi, event, dan upload pindah ke migrasi sprint yang memakainya); status akun `nonaktif`; `admin_list_users()` dimiliki `app_owner`; gerbang persetujuan dan akun aktif di `withSession` + `proxy.ts` (§ 3.2, § 5, § 6.2, § 7, § 8.1, § 8.7, § 10.1) |
| 1.17 | 2026-12-25 | Pertanyaan makanan dan minuman di chat: `server/rules/food-question.ts` menjaga pantangan dan rujukan dokter di luar AI (§ 3.4) |
| 1.16 | 2026-12-24 | Grafik detak: `hr_summary.chart` (rata-rata per menit bergerak, batas zona, rata-rata, tertinggi; tanpa migrasi) dan job `activity.chart` untuk ride lama (§ 4.1, § 5) |
| 1.15 | 2026-12-24 | Sprint 8: usulan zona HR seperti dibangun (§ 3.3g, § 8.2 `zoneCard`), V-06 diuji pada akun nyata; koreksi ingatan menolak gejala darurat (§ 8.4) |
| 1.14 | 2026-12-24 | Sprint 7: chat, bendera merah, ingatan, penilaian, dan ringkasan seperti dibangun (§ 2.4, § 3.4, § 8.4, § 8.5; migrasi 005o–005r). `get_activity_detail` tidak dibuat: ride yang ditanyakan ikut di konteks |
| 1.13 | 2026-12-23 | Sprint 6: keselamatan, cuaca, penyesuaian harian, dan jeda seperti dibangun (§ 3.3d, § 3.3f, § 4.2, § 5, § 6.2, § 6.3, § 8.2, § 8.3, § 8.5; migrasi 005l, 005m, 005n). `safety.reevaluate` berjalan langsung, bukan job. OQ-19 ditutup |
| 1.12 | 2026-12-23 | Geser dan ganti sesi tidak lagi memeriksa jadwal (BR-PRG-07, § 8.2) |
| 1.11 | 2026-12-23 | Sprint 5: satu penilaian per sesi dari semua ride di harinya (migrasi 005k), siapa menulis apa di insight, `insight.write` menggantikan `insight.retry`, `push.send`, kontrak nyata insight/notifikasi/laporan (§ 3.3b, § 3.4, § 4.3, § 5, § 6, § 8) |
| 1.0 | 2026-12-21 | Versi awal. Menutup OQ-01, OQ-07, OQ-10, OQ-11, OQ-12 di PRD (PRD naik ke v1.1) |
| 1.1 | 2026-12-21 | Hasil audit konsistensi (PRD naik ke v1.2). Diperbaiki: role & grant SQL (000_roles, default privileges, pg-boss, tabel better-auth), `admin_list_users()` dimiliki `app_system`, routing webhook lewat worker, sign-up dinonaktifkan + `create-owner` + penerimaan undangan, contoh API yang melanggar BR-INS-05/BR-FUE-01, rumus beban mingguan, urutan aturan kepatuhan, fase & minggu program (tanpa fase `pemulihan`, kalibrasi tanpa `week_in_cycle`, minggu pertama parsial), siklus hidup sesi + `replaces_session_id`, kedaluwarsa kartu aksi, alur kunci/buka, evaluasi ulang keselamatan, algoritma usulan zona (§ 3.3g), sumber heat index aktivitas, jam gowes pasti, jendela polling + Sync sekarang + polling cadangan OAuth, perpindahan API key → OAuth, endpoint onboarding/skrining/riwayat chat/laporan mingguan, pemetaan label tampilan, seed config tambahan (R0 & R1), job R1 |
| 1.3 | 2026-12-22 | S0-09: VPS dipakai bersama app lain (livechat) — reverse proxy = **nginx host** yang sudah ada + certbot (bukan Caddy); `web` di `127.0.0.1:3100`; VPS 3,8 GB / 1 vCPU + swap 2 GB; domain `pacey.web.id` |
| 1.10 | 2026-12-23 | Pantangan sebagai pilihan tetap, bukti per item (`aman:<pantangan>`), tabel `fuel_visibility` dan `PUT /api/fuel/visibility` (migrasi 005j, § 8.6) |
| 1.9 | 2026-12-23 | Kelompok item fueling `makanan`/`minuman`/`gel_bar`, dipilih pengguna untuk item sendiri; EJ Sport (migrasi 005i, § 8.6) |
| 1.8 | 2026-12-23 | Sprint 4: fueling & tabel cairan (§ 3.3e, migrasi 005h), kontrak nyata sesi/geser/ganti/kartu (§ 8.2) dan stok fueling (§ 8.6); OQ-06 & OQ-08 ditutup |
| 1.7 | 2026-12-22 | Sprint 3: `server/ai` lewat combo 9Router tiga penyedia, konteks program yang dikirim (§ 3.4), susun ulang & kunci pada `weekly.plan` (§ 2.3, § 3.3c), `tick` berbasis keadaan (§ 5), bentuk nyata `GET /api/today` (§ 8.2), langkah onboarding 8 = program (§ 8.6), grafik SVG tanpa Recharts (§ 1.3), migrasi 005e & 005f |
| 1.6 | 2026-12-22 | Sprint 2: dataset & endpoint BMKG (§ 4.2, migrasi 005c), aturan program yang dirinci saat implementasi + `prg.load_per_hour` & `prg.long_ride` (§ 3.3c, migrasi 005d), langkah onboarding & `/api/settings` (§ 8.6), gerbang halaman `proxy.ts`, layar skrining di dalam `_pages/onboarding` |
| 1.5 | 2026-12-22 | Ride yang dihitung ulang intervals.icu diproses lagi (`analyzed` > `processed_at`) dan ride yang dihapus di sana ikut dihapus setelah API menjawab 404; rekonsiliasi memeriksa 42 hari; webhook wellness & sport settings ternyata tersedia |
| 1.4 | 2026-12-22 | Sprint 1: impor riwayat = 3 request (ringkasan HR hanya 7 hari terakhir), zona HR & penanda impor disimpan di `connection` (migrasi 005b), jeda rekaman `hr.max_sample_gap_s`, V-02 dari cookbook resmi, batas keras 100 request, penundaan job, `scripts/connect-intervals.ts`, `AppShell` sebagai layout route group `(app)` |
| 1.2 | 2026-12-21 | Keputusan pemilik: frontend Feature-Sliced Design v2.1 di `src/` (layer `_app`/`_pages`), backend dipindah dari `lib/` ke `server/` di luar FSD; § 3.5 guardrail (Steiger, ESLint, lefthook, hook Claude Code, `/code-audit`); § 3.6 desain UI/UX dengan impeccable; pemetaan modul § 3.2 ke slice FSD; CI menambah Steiger & build; status disetujui |

## 0. Keputusan yang menutup pertanyaan terbuka PRD

| OQ PRD | Keputusan | Alasan |
|---|---|---|
| OQ-01 | Perubahan zona HR yang disetujui pengguna **ditulis ke pengaturan zona intervals.icu** (scope `SETTINGS:WRITE`) | BR-DAT-04 mengambil metrik dari intervals.icu; bila zona hanya di app, beban & waktu-per-zona intervals.icu memakai zona lama dan tidak konsisten dengan penilaian app |
| OQ-07 | Wellness diambil **2× sebelum jam gowes** (−60 menit + ulang 2 jam kemudian bila data belum masuk) **+ saat app dibuka** (maks 1× per 30 menit) | Webhook wellness ada di formulir OAuth tetapi belum dipakai; ±10 request/hari, jauh di bawah batas 100 (C2) |
| OQ-03/04/05 | Angka awal program ditetapkan pemilik (PRD v1.2 BR-PRG-04/08/11/16) dan disimpan di `config_value` | Membuka blokir penyusunan program R0 |
| Polling | Jendela polling **05.00–21.00 waktu lokal** + tombol **Sinkronkan sekarang** (FR-DAT-10) | Muat di batas 100 request/hari; pengguna tetap bisa sync seketika |
| OQ-10 | LLM lewat **9Router** (gateway OpenAI-compatible, self-host) dengan **nama model per tugas di konfigurasi**. **R0: model gratis** yang mendukung tool calling & keluaran JSON. **Sebelum R1: wajib pindah ke model berbayar** dengan ketentuan tidak melatih model dari data pengguna. Anggaran R1 **≤ $2/pengguna/bulan**, kuota chat **20 pesan/hari** — angka awal (T3) | Pilihan pemilik. Model gratis = biaya $0 untuk R0 yang hanya memakai data pemilik sendiri; risiko pelatihan model tidak dapat diterima untuk data kesehatan teman (R1) |
| OQ-11 | **Next.js full-stack TypeScript** + **PostgreSQL 16** + proses **worker** TypeScript, semuanya di **satu VPS Hostinger lokasi Indonesia (≥4 GB RAM)** dengan Docker Compose | Pemilik menguasai React/Next.js; beban app didominasi menunggu I/O (intervals.icu, LLM, BMKG) sehingga Rust tidak memberi manfaat sepadan; data kesehatan tersimpan di Indonesia (UU PDP) |
| OQ-12 | Target NFR PRD **final**: insight ≤5 menit (webhook) / ≤20 menit (polling), kartu Hari ini ≤3 detik di 4G, chat mulai tampil ≤5 detik. Ditambah: satu VPS, backup database harian, **tanpa SLA formal** di R0–R1 | Disetujui pemilik |

Keputusan yang **ditolak** dengan alasan: backend Rust (lihat OQ-11), Hermes Agent sebagai otak coach (bertentangan dengan BR-PRG-14 — coach bukan agen otonom; memori harus berupa tabel yang dapat dilihat/dihapus pengguna, FR-CHT-05), akun langganan AI lewat 9Router (melanggar ToS penyedia untuk backend produk).

## 1. Ringkasan arsitektur

### 1.1 Prinsip inti

1. **Mesin aturan memegang kendali, AI menjelaskan.** Semua angka yang menentukan keselamatan dan kepatuhan (label kepatuhan, sinyal keselamatan, rencana fueling, pagar program) dihitung **deterministik** di kode TypeScript yang diuji. LLM hanya memilih di dalam pagar dan menulis teks. (BR-PRG-14, BR-FUE-03, NFR-AIS-01)
2. **Satu bahasa, satu repo, satu server.** Next.js untuk PWA + API + webhook, satu proses worker untuk jadwal & antrean, PostgreSQL untuk semua data **termasuk antrean** (tanpa Redis).
3. **Gagal dengan anggun.** LLM, BMKG, Open-Meteo, dan push boleh gagal tanpa memblokir fitur lain; setiap keluaran AI punya fallback deterministik. (NFR-REL-02, NFR-REL-03, FR-NTF-02)
4. **Hemat request intervals.icu.** Setiap panggilan dihitung per pengguna per hari dan dihentikan sebelum batas. (C2, NFR-API-01)
5. **Angka awal (T3) di database, bukan di kode.** Tabel `config_value` dibaca saat runtime. (NFR-MNT-02)
6. **Isolasi data di level database.** Row Level Security PostgreSQL di setiap tabel milik pengguna. (NFR-SEC-02, BR-ADM-02)

### 1.2 Pola inti: pipeline "fakta → aturan → AI → validasi"

Setiap fitur coach mengikuti urutan yang sama:

```
Fakta (data intervals.icu, cuaca, profil, riwayat)
  → Mesin aturan (hitung label, batas, sinyal, angka fueling)       ← deterministik, diuji
  → LLM (pilih sesi di dalam batas / tulis teks dari fakta)          ← boleh gagal
  → Validator (skema JSON + aturan BR + cek angka)                  ← tolak / coba ulang 1× / fallback
  → Simpan & tampilkan
```

### 1.3 Tumpukan teknologi

| Lapisan | Pilihan | Alasan singkat | PRD |
|---|---|---|---|
| Bahasa | TypeScript (strict) | Satu bahasa untuk UI, API, worker, mesin aturan | OQ-11 |
| Web app | Next.js (App Router), React | Dikuasai pemilik; route handler untuk API & webhook | C6 |
| PWA | `app/manifest.ts` bawaan Next.js + service worker tulisan tangan `public/sw.js` (hanya push & klik notifikasi) | Tanpa library PWA; offline bukan kebutuhan | C6, FR-NTF-01 |
| Web push | `web-push` (VAPID) | Standar Web Push; termasuk iOS ≥16.4 yang di-Add to Home Screen | FR-NTF-01, NFR-CMP-01 |
| UI | Tailwind CSS + komponen sendiri; grafik tren SVG sendiri (`_pages/today/lib/trend-line.ts`; tanpa pustaka grafik, dua garis tidak sepadan dengan ukurannya). Token warna diuji kontras ≥4,5:1; zona/label/level selalu teks + ikon; target sentuh min 44×44 px; istilah teknis lewat komponen "?" bersama | Cukup untuk kartu & 2 grafik ringkas | FR-DSB-02, NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-USA-02, § 12 PRD |
| Database | PostgreSQL 16 | Relasional, RLS, JSONB, sekaligus antrean | NFR-SEC-02 |
| Akses DB | SQL migrasi tulisan tangan (sumber kebenaran) + Kysely (query builder bertipe) + `kysely-codegen` (tipe dari skema) | SQL tetap terlihat & dapat diaudit; tipe tanpa skema ganda | § 6 |
| Antrean & jadwal | `pg-boss` (antrean di PostgreSQL) | Retry, penundaan, jadwal tanpa Redis | NFR-REL-01/02 |
| Auth | `better-auth` (email + kata sandi, sesi di PostgreSQL) | Satu library, adapter PostgreSQL, tanpa layanan eksternal | FR-ONB-01 |
| Validasi | `zod` | Validasi input API & keluaran LLM | NFR-AIS-01 |
| Klien LLM | SDK `openai` (npm) diarahkan ke endpoint 9Router | 9Router OpenAI-compatible; ganti model/penyedia tanpa ubah kode | OQ-10 |
| Gateway LLM | 9Router (self-host, Docker) memakai **API key resmi** penyedia | Fallback antar penyedia, pelacakan pemakaian | OQ-10 |
| Reverse proxy | nginx host (sudah ada di VPS bersama) + certbot | HTTPS Let's Encrypt; VPS dipakai bersama app lain yang sudah memegang 80/443 | NFR-SEC-01 |
| Deploy | Docker Compose di VPS; image dari GitHub Actions → GHCR | Sederhana, dapat diulang | § 9 |
| Log | `pino` (JSON ke stdout) | Dibaca via `docker compose logs` | § 9.4 |
| Uji | Vitest (mesin aturan + validator + adapter) | Logika kritis wajib teruji | G3 |
| Arsitektur frontend | Feature-Sliced Design v2.1 di `src/` (layer `_app`/`_pages` sesuai panduan resmi Next.js); backend `server/` di luar FSD | Batas modul jelas & dapat dicek mesin; pilihan pemilik | § 3.1, § 3.5 |
| Linter & guardrail | Steiger + `@feature-sliced/steiger-plugin` (linter resmi FSD), ESLint flat config, lefthook (pre-commit), hook Claude Code | Kriteria `/code-audit` yang dapat dicek mesin ditegakkan otomatis | § 3.5 |
| Desain | Skill impeccable → `PRODUCT.md`, `DESIGN.md`, `tokens.css`, brief per layar | Tampilan konsisten & teraudit; token tunggal | NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, § 12 PRD |

### 1.4 Non-tujuan arsitektur (sengaja tidak dipakai)

| Tidak dipakai | Alasan |
|---|---|
| Microservices / backend terpisah | Satu orang membangun; satu repo cukup sampai ada bottleneck terukur |
| Redis / message broker | `pg-boss` di PostgreSQL cukup untuk puluhan pengguna |
| Vector database / RAG | Memori coach per pengguna kecil (puluhan item) → dimasukkan utuh ke prompt |
| Agen otonom (Hermes, Agent SDK) | Bertentangan dengan BR-PRG-14 |
| Kubernetes, load balancer, CDN | Satu VPS; trafik puluhan pengguna |
| Mode offline PWA | Tidak ada di PRD; data selalu dari server |
| Penyimpanan stream HR mentah | Hanya ringkasan per aktivitas (termasuk rata-rata per menit) yang disimpan (privasi + ukuran); stream bisa diambil ulang dari intervals.icu |
| Staging environment di R0 | Hanya pemilik; ditambah sebelum R1 (§ 9.1) |
| Menulis program ke kalender intervals.icu | Di luar lingkup PRD § 4.2 |

## 2. Diagram arsitektur

### 2.1 Sistem keseluruhan

```mermaid
flowchart LR
  subgraph Atlet
    D[Jam / bike computer]
    P[PWA di HP & desktop]
  end
  subgraph Eksternal
    PL[Platform perangkat<br/>Huawei Health, Garmin, Coros, Wahoo]
    I[intervals.icu API]
    B[BMKG prakiraan]
    O[Open-Meteo Air Quality]
    L[Penyedia LLM]
    WP[Layanan web push<br/>FCM, Apple, Mozilla]
  end
  subgraph VPS["VPS Hostinger (Indonesia) — Docker Compose"]
    C[nginx host :443]
    W[web: Next.js<br/>PWA + API + webhook]
    K[worker: pg-boss<br/>jadwal & antrean]
    DB[(PostgreSQL 16)]
    R[9Router<br/>jaringan internal saja]
  end
  D --> PL --> I
  P <-->|HTTPS| C --> W
  I -->|webhook ACTIVITY_*| C
  W <--> DB
  K <--> DB
  W -->|chat| R
  K -->|insight, program| R
  R --> L
  K -->|REST| I
  W -->|OAuth, cek koneksi, tulis zona| I
  K --> B
  K --> O
  K --> WP --> P
```

### 2.2 Alur data ride baru (S1)

```mermaid
flowchart TD
  A[Webhook ACTIVITY_UPLOADED<br/>atau polling 15 menit] --> B{Sudah ada<br/>intervals_id?}
  B -- ya, tidak dihitung ulang --> Z[Metrik diperbarui, stream tidak diambil, EC-DAT-04]
  B -- dihapus di intervals.icu, 404 --> Y[Hapus baris activity]
  B -- tidak --> C[Job activity.process]
  C --> D[GET activity; streams time, heartrate,<br/>velocity hanya untuk sepeda]
  D --> E[Ringkas HR: detik per zona<br/>bergerak saja, lonjakan, kualitas HR]
  E --> F[Buang stream mentah]
  F --> G{Sepeda?}
  G -- tidak --> G2[Simpan, tanpa penilaian, EC-DAT-02]
  G -- ya --> H[Cocokkan ke sesi di tanggalnya, BR-PRG-15<br/>semua ride hari itu dinilai bersama]
  H --> I[Mesin aturan: label kepatuhan<br/>BR-INS-01…06]
  I --> J[Simpan session_assessment<br/>FR-DAT-09]
  J --> K[Mesin aturan: dampak ke program<br/>BR-PRG-05/06]
  K --> L[Mesin aturan memilih kalimat ulasan<br/>review.ts, FR-INS-01]
  L --> N[Simpan pilihannya, insight siap]
  N --> P[Kotak notifikasi + push, sekali per ride]
```

### 2.3 Sequence: penyusunan program mingguan (S3)

```mermaid
sequenceDiagram
  participant T as worker tick (tiap 5 menit)
  participant Q as pg-boss
  participant J as job weekly.plan
  participant RE as Mesin aturan
  participant AI as 9Router → LLM
  participant DB as PostgreSQL
  T->>DB: pengguna yang waktu lokalnya melewati Minggu 19.00?
  T->>Q: enqueue weekly.plan(user)
  Q->>J: jalankan
  J->>DB: ambil profil, jadwal, target, riwayat 4 minggu, CTL/ATL, memori, peringatan
  J->>RE: buildConstraints() → fase, slot hari, maks menit, jumlah sesi berat, rentang beban (ramp)
  J->>AI: pilih sesi per slot (JSON) + penjelasan
  AI-->>J: draft
  J->>RE: validateWeek(draft)
  alt lolos
    J->>DB: simpan program_week + session (source=ai)
  else melanggar
    J->>AI: ulang 1× dengan daftar pelanggaran
    AI-->>J: draft 2
    J->>RE: validateWeek(draft 2)
    alt masih melanggar / AI gagal
      J->>RE: fallbackWeek() (template deterministik)
      J->>DB: simpan (source=fallback)
    end
  end
  J->>DB: laporan mingguan + notification
  J->>Q: enqueue push
```

### 2.4 Sequence: chat dengan kartu aksi (S4)

```mermaid
sequenceDiagram
  participant U as PWA
  participant W as web /api/chat
  participant S as Detektor bendera merah
  participant AI as 9Router → LLM
  participant RE as Mesin aturan
  participant DB as PostgreSQL
  U->>W: pesan
  W->>S: cek kata kunci gejala (deterministik)
  alt gejala jelas
    W->>DB: safety_alert merah + kunci program (BR-SAF-03, BR-PRG-12)
    W-->>U: layar bendera merah 112 & 119
  else dinegasikan atau tidak jelas
    W-->>U: "Kamu sedang atau baru saja merasakan ini?" (tanpa AI, tanpa menyimpan)
  else normal
    W->>DB: konteks: data, program, memori aktif, 20 pesan terakhir
    W->>AI: stream jawaban + tool (propose_*, save_memory)
    AI-->>W: teks + tool call propose_move_session
    W->>RE: pra-validasi usulan
    W->>DB: action_card (pending, hasil pra-validasi)
    W-->>U: stream teks + kartu aksi
    U->>W: POST /api/action-cards/:id/decide (setuju)
    W->>RE: validasi ulang pada kondisi terbaru (BR-PRG-14)
    alt valid
      W->>DB: terapkan perubahan, kartu accepted
    else tidak valid lagi
      W->>DB: kartu invalid + alasan
    end
    W-->>U: hasil
  end
```

## 3. Modul

### 3.1 Struktur repo

Frontend memakai **Feature-Sliced Design v2.1** di `src/`; backend di `server/` di luar FSD (FSD resmi ditujukan untuk frontend). Aturan lengkap (layer, public API, penamaan, peta slice, mandat) ada di **[Pedoman FSD](../../fsd_guideline.md)**; dokumen itu yang berlaku bila ada perbedaan detail struktur `src/`.

```
app/                      Router Next.js — HANYA re-export (panduan resmi FSD + Next.js)
  layout.tsx, manifest.ts   → dari src/_app
  hari-ini/page.tsx …       → `export { TodayPage as default } from '@/_pages/today'`
  api/**/route.ts           → `export { GET } from '@/_app/api-routes'`
src/                      FRONTEND, layer FSD (dilint Steiger + ESLint)
  _app/                   providers, layouts, styles/tokens.css, api-routes/ (satu-satunya pintu ke server/)
  _pages/                 komposisi halaman (today, onboarding, session, insight, chat, settings, …)
  widgets/                blok UI mandiri (app-shell, …)
  features/               aksi pengguna (decide-card, rate-coach, …)
  entities/               training-day, assessment, weather, … (tipe, UI dasar, api)
  shared/                 ui (komponen dasar), api (fetch ke /api), lib, config (routes, external-urls)
server/                   BACKEND, di luar FSD; tidak boleh mengimpor src/
  db/                     koneksi Kysely (pool rls, pool transaksi pengguna, pool sistem), withUser(), lockAthlete()
  rules/                  MESIN ATURAN — TypeScript murni, tanpa I/O, diuji Vitest
    compliance.ts         BR-INS-01…06 (label, lonjakan, panas, MTB, HR rusak)
    hr-summary.ts         ringkasan stream: detik per zona, lonjakan, kualitas
    pause-shift.ts        koreksi ride dijeda yang jam kecepatan dan detaknya bergeser
    program.ts            pintu mesin program: program-constraints (buildConstraints), program-validate (validateWeek), program-fallback (fallbackWeek), BR-PRG-*
    adjust.ts             penyesuaian harian BR-PRG-05/06, BR-SAF-*, BR-WEA-*
    safety.ts             sinyal & level BR-SAF-01/02 (detektor bendera merah: red-flag.ts)
    fueling.ts            BR-FUE-01…08, jadwal per menit & km
    weather.ts            heat index (rumus NWS), band cuaca, BR-WEA-01/02
    xp.ts                 (R1) BR-GAM-01…07
  ai/                     klien LLM, prompt, skema keluaran zod, validator, fallback
  intervals/              klien intervals.icu + penghitung request harian
  weather/                adapter BMKG & Open-Meteo
  push/                   web-push + kotak notifikasi
  config/                 pembaca config_value (cache 60 detik)
  crypto/                 enkripsi token AES-256-GCM
worker/
  index.ts                pg-boss: tick + handler job (hanya mengimpor server/)
db/migrations/            001_….sql dst. (sumber kebenaran skema)
public/sw.js              service worker (push, notificationclick)
docker/                   compose.yml, nginx-pacey.conf, vps-setup.md
middleware.ts             (bila perlu) wajib di root menurut panduan Next.js FSD
steiger.config.ts, eslint.config.mjs, lefthook.yml, .claude/settings.json   guardrail (§ 3.5)
PRODUCT.md, DESIGN.md     artefak desain impeccable (§ 3.6)
```

### 3.2 Pemetaan modul ke PRD

| Modul | Tanggung jawab | Referensi PRD |
|---|---|---|
| `_pages/onboarding` (termasuk skrining) + `features/connect-intervals`, `features/edit-athlete` | Layar 1–9 onboarding, simpan & lanjut; target ±5 menit (NFR-USA-01) | FR-ONB-01, FR-ONB-02, FR-ONB-03, FR-ONB-04, FR-ONB-05, FR-ONB-06, FR-ONB-07, FR-ONB-08, FR-ONB-09, FR-ONB-10, FR-ONB-11, FR-ONB-13, FR-ONB-14 (R1), FR-ONB-16, PRD § 8.1 |
| `_pages/settings` | Ubah profil, jadwal, target, perangkat, bahasa, nada; unggah ride | FR-ONB-12, FR-ONB-02, FR-CHT-08, FR-DAT-07, BR-PRG-13 |
| `shared/i18n`, `shared/i18n-rsc`, `features/choose-language`, `server/i18n` | Dua bahasa. Kunci kamus = teks Indonesia (`t("…")`), jadi teks yang belum diterjemahkan tampil dalam bahasa Indonesia; uji menggagalkan kunci yang hilang atau tidak terpakai. Bahasa disimpan di `athlete.language`; cookie `pacey_lang` dipakai sebelum login dan disamakan `proxy.ts`. Di server bahasa dibawa `runInLanguage` (AsyncLocalStorage) per permintaan dan per job. Mesin kata chat berbahasa Indonesia; pesan Inggris dipetakan dulu oleh `server/rules/english-wish.ts` | FR-ONB-02 |
| `server/intervals` + `_app/api-routes` (oauth, webhooks, sync) + `_pages/today` | OAuth, API key R0, webhook, polling, Sinkronkan sekarang, impor riwayat, tulis zona, upload (R1), putus koneksi (R1) | FR-DAT-01, FR-DAT-10, FR-DAT-02, FR-DAT-03, FR-DAT-04, FR-DAT-06, FR-DAT-07 (R1), FR-DAT-08 (R1), BR-DAT-01, BR-DAT-02, BR-DAT-04, C1, C2 |
| `server/rules/hr-summary.ts`, `pause-shift.ts` | Deteksi HR rusak, ringkasan zona, koreksi ride dijeda | FR-DAT-05, BR-INS-06, BR-INS-09 |
| `_pages/today` + `entities/training-day` + `server/today`, `server/wellness/checkin.ts` | Kartu Hari ini, tren, daftar ride, check-in, link intervals.icu | FR-DSB-01, FR-DSB-02, FR-DSB-03, FR-DSB-04, FR-DSB-05, BR-DAT-03 |
| `server/rules/program.ts`, `adjust.ts` + `server/program` + `server/ai/program.ts` + job `weekly.plan`, `daily.morning` | Program hybrid, fase, kalibrasi, geser/ganti, penyesuaian harian, mode jeda, ride bebas | FR-PRG-01, FR-PRG-02, FR-PRG-03, FR-PRG-04, FR-PRG-05, FR-PRG-06, FR-PRG-07, FR-PRG-08, FR-PRG-09, FR-PRG-10, FR-PRG-11, BR-PRG-01…17 |
| `server/rules/compliance.ts` + job `activity.process` + `server/rules/review.ts`, `review-lines.ts`, `review-detail.ts`, `server/insight/review.ts`, `server/bike` | Penilaian, kartu insight 7 bagian, rasa ride, ride bebas, penanda keterbatasan | FR-INS-01, FR-INS-02, FR-INS-03, FR-INS-04, FR-INS-05, FR-INS-06, FR-INS-07, FR-INS-08, FR-DAT-09, BR-INS-01…08 |
| `server/rules/fueling.ts`, `fueling-food.ts`, `fueling-schedule.ts`, `fueling-level.ts` + `server/session/fueling-card.ts` + tabel `fuel_item` | Rencana fueling, saran makan, evaluasi, stok, pantangan, level | FR-FUE-01, FR-FUE-02, FR-FUE-03, FR-FUE-04, FR-FUE-05, FR-FUE-06, FR-FUE-07, FR-FUE-08, FR-FUE-09, BR-FUE-01…09 |
| `_pages/chat` + `_pages/memories` + `_app/api-routes` (chat, memory) + `server/chat` + `server/memory` + `server/ai/chat-prompt.ts` | Chat streaming, tool kartu aksi, memori, cakupan topik, kuota (R1), nada | FR-CHT-01, FR-CHT-02, FR-CHT-03, FR-CHT-04, FR-CHT-05, FR-CHT-06 (R1), FR-CHT-07, FR-CHT-08, BR-CHT-01…06 |
| `features/rate-coach` + `_pages/progress` | 👍/👎 + alasan; ringkasan metrik sukses | FR-QLT-01, FR-QLT-02, G1–G4 |
| `server/rules/safety.ts` + job `daily.morning` | Sinyal harian, 3 level, bendera merah, keluhan nyeri, sakit, abaikan Kuning/Oranye, disclaimer | FR-SAF-01, FR-SAF-02, FR-SAF-03, FR-SAF-04, FR-SAF-05, FR-SAF-06, FR-SAF-07, BR-SAF-01…08 |
| `server/weather` + job `weather.evening`, `daily.morning` | BMKG, AQI, usulan cuaca, notifikasi malam & pagi, atribusi | FR-WEA-01, FR-WEA-02, FR-WEA-03, FR-WEA-04, FR-WEA-05, BR-WEA-01…03 |
| `server/push` + `public/sw.js` | Web push + kotak notifikasi | FR-NTF-01, FR-NTF-02, BR-NTF-01…04 |
| `server/progress`, `server/rules/{xp,mission,badge,proof}.ts`, `entities/progress`, `_pages/progress` (R1) | XP, tier, misi, lencana, bukti progres, hitung mundur | FR-GAM-01, FR-GAM-02, FR-GAM-03, FR-GAM-04, FR-GAM-05, FR-GAM-06, BR-GAM-01…09 |
| `server/event`, `server/rules/{event,race-plan,gpx}.ts`, `entities/event`, `_pages/event` (R1) | Event, kesiapan, taper, rencana hari H, GPX | FR-EVT-01, FR-EVT-02, FR-EVT-03, FR-EVT-04, FR-EVT-05, FR-EVT-06, FR-EVT-07, FR-EVT-08, BR-EVT-01…06 |
| `_pages/invite`, `_pages/consent`, `_pages/admin`, `features/leave-account`; `server/account`, `server/admin`, `server/auth/invite.ts`, `server/intervals/disconnect.ts`, `server/retention` (R1) | Undangan, persetujuan, status akun, putus koneksi, hapus akun, retensi | FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, FR-ADM-06, FR-ONB-14, FR-DAT-08, BR-ADM-01…06 |
| — (R2) | Pendaftaran & pembayaran, izin wali, aturan remaja | FR-ADM-05, FR-ONB-15, BR-SAF-09 → revisi PRD & arsitektur R2 |

### 3.3 Mesin aturan — algoritma kunci

Semua fungsi murni: input objek, output objek, tanpa akses DB/jaringan. Nilai ambang dibaca dari `config_value` oleh pemanggil dan diteruskan sebagai argumen.

**a. Ringkasan HR (`hr-summary.ts`, FR-DAT-05).** Input stream `time` (detik), `heartrate`, `velocity_smooth`. Tiap titik rekaman mewakili waktu sampai titik berikutnya (perekaman bisa tidak per detik); jeda > `hr.max_sample_gap_s` (awal 10 detik) dianggap perekaman berhenti. Waktu dianggap **bergerak** bila kecepatan ≥ `hr.moving_speed_min_ms` (awal 0,5 m/s); titik tanpa kecepatan (GPS hilang, lazim di jam Huawei: ±30–40% titik) dianggap bergerak karena perekaman jalan. Dicek dengan 5 ride nyata: waktu bergerak ≤3% dari intervals.icu. Keluaran: detik bergerak per zona (batas zona yang melekat di aktivitas, `icu_hr_zones`; cadangan `connection.hr_zones`), daftar segmen kontinu di atas batas atas zona target (mulai, durasi; kosong untuk ride bebas), dan `hr_quality`:
- `tidak_ada` bila stream HR kosong (EC-DAT-03);
- `rusak` bila > `hr.dropout_ratio_max` (awal 10%) detik bergerak tanpa HR, **atau** ada lompatan > `hr.jump_bpm_per_s` (awal 25 bpm/detik) lebih dari `hr.jump_count_max` kali (awal 5);
- selain itu `ok`.

Sebab `rusak` tidak disimpan. `readRecording` menghitungnya dari ringkasan, jadi berlaku juga untuk ride lama: detik tanpa detak = `movingS` − jumlah `zoneS`; bila porsinya > `hr.dropout_ratio_max`, sebabnya detak yang hilang, selain itu lonjakan (detak tertingginya disembunyikan). Tanpa batas zona, sebabnya tidak diketahui dan catatannya umum. Ride `rusak` tetap menampilkan grafik dan waktu per zona. Zonanya hanya dikirim ke AI sebagai cerita (`zona_dinilai` false, `rekaman_detak` berisi menit terekam dan tidak terbaca); pemeriksa kalimat menolak penilaian zona, kesimpulan untuk seluruh ride, dan tebakan tentang bagian yang hilang.

**Ride dijeda dengan jam bergeser (`pause-shift.ts`, BR-INS-09, EC-DAT-10).** `summarizeRide` dipanggil sebelum `summarizeHr`. Pada ride ini kecepatan dirapatkan dari awal rekaman, detak tetap di jam sebenarnya, jadi bagian setelah jeda muncul dua kali. Terdeteksi bila semua benar: ada celah > `hr.max_sample_gap_s`; detik "hanya kecepatan" dan "hanya detak" masing-masing ≥ `hr.shift_min_ratio` (awal 5%) waktu gerak dan selisihnya ≤ `hr.shift_diff_max_ratio` (awal 30%) dari yang lebih lama; `moving_time` meleset > `hr.shift_time_error_max` (awal 5%) dari `distance` ÷ `average_speed`, sedangkan detik berkecepatan tidak. Salah satu angka itu tidak ada = tidak dikoreksi.
- Waktu gerak = detik dengan kecepatan ≥ `hr.moving_speed_min_ms`. Detaknya diringkas dari titik yang punya detak saja, di jamnya sendiri, tanpa kecepatan; detik berhenti yang detaknya terekam ikut masuk zona karena tidak bisa dikenali. `hr_summary.movingS` = yang lebih lama dari waktu gerak dan lama detak, supaya rasio zona tidak lewat 100%.
- `hr_quality` dinilai dari detak yang seharusnya ada: kurang > `hr.dropout_ratio_max` dari waktu gerak, atau melonjak = `rusak`.
- Tanpa detak tidak ada kembarannya. Yang dihitung titik tanpa kecepatan **setelah** kecepatan terakhir; GPS yang putus lalu kembali tidak dikoreksi. GPS yang mati dari jeda sampai selesai tidak bisa dibedakan dan ikut terpotong.
- `activity.moving_time_s` berisi hasil koreksi, jadi semua pembacanya ikut benar. `source_moving_time_s` berisi angka asli (null = tidak dikoreksi). `saveActivities` membandingkan angka asli, jadi sinkron ulang tidak menimpa koreksi dan tidak memproses ride lagi. `activity.chart` hanya mengoreksi ride yang belum pernah diringkas.
- `source_moving_time_s` terisi → `isPauseShifted` di fakta ulasan: kalimat yang menyebut tanjakan sebagai sebab detak naik tidak dipilih. `load` tetap dari intervals.icu (BR-DAT-04).

**b. Label kepatuhan (`compliance.ts`, BR-INS-01…06).** Dihitung dari **semua ride sepeda di tanggal sesi** (BR-PRG-15): detik bergerak dan detik per zona dijumlahkan, blok inti dicari lintas ride, rasa ride yang dipakai adalah yang terberat. Ride dengan HR tak tepercaya diabaikan dari rasio zona selama porsinya ≤ `hr.dropout_ratio_max` waktu hari itu; lebih dari itu berlaku aturan durasi. Beban ≥ `ins.overload_ratio` (awal 1,3) kali rencana → penanda `beban_lebih` yang hanya mengingatkan (EC-INS-01); bila beban tidak ada atau HR-nya rusak, dipakai rasio durasi. `durasi_ok` = detik bergerak ≥ 80% rencana (batas inklusif). Urutan keputusan (aturan pertama yang cocok berlaku):
1. Ride `mtb`/`gravel` **dan** sensor `pergelangan` → BR-INS-05, **apa pun kualitas HR-nya**: `sesuai` bila `durasi_ok` dan rasa ride sesuai jenis sesi (santai: ringan/pas; berat: berat/sangat berat); `sebagian` bila tepat satu dari keduanya terpenuhi, atau `durasi_ok` tanpa rasa ride; selain itu `belum_sesuai`. `zone_ratio` disimpan null.
2. `hr_quality` = `tidak_ada` atau `rusak` → BR-INS-06 / EC-DAT-03: `durasi_ok` → `sesuai`, selain itu `belum_sesuai`. `zone_ratio` null.
3. Selain itu: `zona_ok` = rasio zona ≥ 70%.
   - Sesi santai: rasio = detik di zona target atau di bawahnya ÷ detik bergerak, setelah **toleransi lonjakan** BR-INS-03: segmen di atas zona yang < 120 detik dianggap di zona **hanya bila** total segmen < 120 detik ≤ 15% detik bergerak.
   - Panas (BR-INS-04) — **hanya sesi santai**: heat index saat ride ≥ 32°C **dan** rasa ride `ringan`/`pas` → semua detik di atas zona dianggap di zona.
   - Sesi berat: rasio = detik di zona target **atau di atasnya** di dalam **jendela blok inti**, ÷ total **detik** blok inti. Jendela blok inti dicari serakah: untuk tiap blok rencana berdurasi L, pilih jendela L detik bergerak yang tidak tumpang-tindih dengan skor detik-di-zona tertinggi. Pemanasan & pendinginan tidak memengaruhi label (BR-INS-02).
4. Label: dua syarat → `sesuai`; satu → `sebagian`; nol → `belum_sesuai`. Semua ambang di `config_value` (T3).
5. Rasa ride diisi/diubah setelah penilaian (`POST /api/insights/:id/rpe`) → label dihitung ulang dengan urutan yang sama; `session_assessment` diperbarui (`rules_version` tetap dicatat).

**c. Program (`program.ts`).** `buildConstraints(input)` → fase & minggu dalam siklus (BR-PRG-04, BR-PRG-11), hari tersedia & maks menit (BR-PRG-09), hari ride panjang (BR-PRG-10), jumlah sesi berat maksimum (BR-PRG-01), rentang beban mingguan dari ramp CTL (BR-PRG-03), status kunci/jeda (BR-PRG-12, BR-PRG-08). `validateWeek(draft, constraints)` → daftar pelanggaran ber-ID BR (kosong = lolos). `fallbackWeek(constraints)` → minggu valid dari template tetap (Endurance di hari tersedia, ride panjang di hari pilihan, sesi berat di slot terjauh dari ride panjang, istirahat sisanya). **`fallbackWeek` wajib lolos `validateWeek` untuk semua kombinasi input** (properti diuji).

Pemetaan target beban mingguan: CTL adalah rata-rata eksponensial 42 hari, sehingga per minggu ΔCTL ≈ (beban harian rata-rata − CTL) × 7/42. Maka **beban mingguan maksimum = 7 × CTL + 42 × `prg.ramp_ctl_max_per_week`** (awal 4 → CTL + 4/minggu), dibatasi total menit tersedia minggu itu. Minggu pemulihan (minggu ke-4 siklus): beban = beban minggu sebelumnya × `prg.recovery_week_load_ratio` (0,6). Setelah mode jeda: beban minggu pertama = beban minggu terakhir sebelum jeda × rasio `prg.resume_after_pause` sesuai lama jeda (BR-PRG-08); sisa minggu <4 hari → minggu penuh berikutnya memakai batas yang sama; jeda yang berulang sebelum satu minggu latihan utuh dijumlahkan (`findResume`). Ini **perkiraan perencanaan**; nilai CTL aktual tetap dari intervals.icu (BR-DAT-04).

Penentuan fase & minggu (BR-PRG-04, BR-PRG-11, BR-PRG-16), dari riwayat `program_week` pengguna:
1. Riwayat aktivitas sepeda < `prg.calibration_history_weeks` (4) minggu → fase `kalibrasi` selama `prg.calibration_weeks` (1; 2 bila tanpa riwayat sama sekali), `week_in_cycle` null, hanya sesi santai.
2. Setelah itu `fondasi` 1 siklus (`prg.phase_weeks.fondasi` = 4 minggu: minggu 1–3 naik, minggu 4 pemulihan), lalu `bangun` (`prg.phase_weeks.bangun` = 4), lalu siklus `bangun` berulang dengan review tiap akhir siklus.
3. "Minggu ke-3 program" pada BR-PRG-01 = minggu ke-3 setelah kalibrasi selesai (fondasi minggu 3).
4. **Program pertama** (onboarding selesai hari X): `week_start` = Senin minggu itu, sesi hanya dibuat untuk tanggal ≥ X; minggu parsial ini dihitung sebagai minggu pertama fasenya. Setelah itu `weekly.plan` normal.
5. Mode jeda tidak memajukan nomor minggu; minggu saat jeda tidak dihitung.
6. Target Turun berat badan (BR-PRG-17): `buildConstraints` mengutamakan sesi Zona 2 untuk slot sisa (tidak mengubah batas sesi berat); prompt coach memuat larangan hitung kalori & larangan menyarankan ride dalam kondisi sangat lapar.
7. Rincian yang ditetapkan saat implementasi (S2-04):
   - Beban sesi diperkirakan dari menit per zona × `prg.load_per_hour` (Zona 1–4 = 30/50/70/90 per jam, angka awal).
   - Ride panjang maksimal `prg.long_ride.start_min` (90 menit) atau 110% ride terpanjang 4 minggu terakhir (`growth_ratio`), mana yang lebih besar, tetap dalam maks menit hari itu.
   - "Mayoritas Zona 2" (BR-PRG-01) = jumlah sesi Zona 2 > jumlah sesi berat. Maksimal 6 hari gowes. Hari pertama yang disusun tidak boleh berat bila sehari sebelumnya berat (BR-PRG-02 lintas minggu & susun ulang).
   - Minggu parsial memakai `sisa hari × CTL` di rumus beban maksimum. Interval hanya di fase bangun; blok Zona 4 maksimal 8 menit; total blok sesi berat maksimal separuh durasi (sisanya pemanasan & pendinginan).
   - Menyusun ulang di tengah minggu: sesi berat dan beban yang sudah dijalani minggu itu dikurangkan dulu dari batas (`done`). Minggu pemulihan: `maxHardSessions` = 0 (BR-PRG-04, keputusan pemilik).
   - Beban minggu sebelumnya = yang lebih besar antara rencana dan yang dijalani. CTL lebih tua dari 14 hari dianggap tidak ada. Ride tanpa beban diperkirakan sebagai Zona 2.
   - Riwayat untuk kalibrasi = lama riwayat **saat program pertama dibuat**, tetap selama kalibrasi.
   - Minggu pemulihan tanpa beban minggu sebelumnya (kosong/0) memakai batas ramp × `prg.recovery_week_load_ratio`.
   - `prg.phase_weeks.bangun` belum berpengaruh: fase bangun berulang per siklus 4 minggu.
   - `notes` memberi bahan penjelasan coach: `tanpa_hari` (EC-PRG-01), `ride_panjang_terbatas` (EC-PRG-02).
8. Event (R1): fase `puncak` (`evt.peak_weeks`) dan `taper` dihitung mundur dari tanggal event utama (BR-EVT-03) dan menggantikan siklus berjalan. Beban minggu taper paling banyak (1 − `evt.taper_volume_cut`) × beban sebelum taper. Hari event tidak menerima sesi; `evt.mini_taper` hari sebelum event latihan hanya boleh santai (BR-EVT-02). Minggu setelah event (FR-EVT-06) = minggu pemulihan: fase `bangun`, `week_in_cycle` = 4, lalu siklus `bangun` baru.

**d. Keselamatan (`safety.ts`).** `evaluateDay({ date, days, formPct, easyRideVeryHard, rideDates, alerts, config })` → `{ level, signals, unknown, action, seeDoctor }` sesuai BR-SAF-01/02 (`action`: istirahat, ringankan, hanya_santai). `unknown` = tanda yang datanya belum cukup; layar menyebutnya dan tidak pernah menulis "aman". Sinyal yang datanya tidak ada tidak dievaluasi (EC-DAT-07, BR-DAT-03). Baseline resting HR = rata-rata `saf.rhr_baseline_days` (30) hari; butuh minimal `saf.rhr_baseline_min_days` (14) hari data; "berturut" = `saf.consecutive_days` (2). Sesi pengganti dihitung `adjustForSafety` (`adjust.ts`) selalu dari sesi asli, jadi aman diulang. Sakit berat → istirahat sampai `saf.symptom_free_days` (2) hari tanpa gejala, lalu mulai ringan sampai satu ride selesai, paling lama `saf.easing_max_days` (7) hari; pilek → sesi santai (BR-SAF-05). Setiap hari dengan ≥1 sinyal menyimpan baris `safety_alert` (sinyal tercatat di `signals`); aturan "1 sinyal bertahan ≥3 hari" dan "Istirahat >7 hari → sarankan dokter" (AC-SAF-04) dihitung dari baris `safety_alert` 14 hari terakhir; karena itu barisnya tetap disimpan walau pengguna sudah gowes, hanya sesinya yang tidak diubah. Penempatan sesi berat ikut menghitung sesi asli yang sedang diringankan, karena bisa kembali kapan saja. `detectRedFlag(text)` → pencocokan kata/frasa bahasa Indonesia & Inggris (contoh: "nyeri dada", "pingsan", "berdebar", "sesak napas"; **daftar lengkap = migrasi 005r** `saf.red_flag_terms`; hasilnya `jelas`, `ragu`, atau null). Detektor ini **berjalan sebelum LLM** di setiap pesan chat (EC-CHT-02), sehingga tidak bergantung pada kualitas model gratis. Positif palsu diterima (lebih aman); pengguna dapat membuka kunci lewat konfirmasi izin dokter (EC-SAF-02).

**e. Fueling (`fueling.ts`).** Deterministik penuh: level (BR-FUE-01/02) + durasi rencana → target g/jam & total. Batas level Standar inklusif: durasi < 60 menit → hanya minum; 60 ≤ durasi ≤ 120 → 30 g/jam; > 120 → maks 60 g/jam, dijaga di setiap jendela 60 menit → item dari stok pengguna (atau daftar default, EC-FUE-01) yang lolos filter pantangan (BR-FUE-05) → minuman berkarbo pertama jadi `carbs.drink`, satu porsi per ≥60 menit dan dibulatkan ke bawah per setengah porsi, atau seperempat bila karbonya >50 g per porsi; `sipsPerPortion` membaginya per minum dengan jeda kelipatan 5 menit (BR-FUE-08) → sisa jatah per jam diisi makanan dan gel, tiap 20 menit bila jatahnya >30 g/jam, selain itu tiap 30 menit → jadwal per menit → konversi km memakai median kecepatan rata-rata 5 ride terakhir dengan jenis sesi sama (EC-FUE-02: tanpa data → menit saja). Saran cairan & elektrolit memakai tabel `config_value` `fue.fluid_table` (jeda teguk, ml/jam, batas heat index; bila null, kartu tanpa angka ml). Heat index dari prakiraan jam gowes; null bila cuaca tidak tersedia. "Jenis sesi sama" = ride yang terpasang ke sesi sejenis (`activity.session_id`). Item tanpa tag `bahan_tunggal` tidak ditawarkan ke pengguna dengan alergi, vegetarian, atau pantangan; item sendiri diberi tag `aman:<pantangan>` saat pengguna mengecek label, jadi pantangan baru otomatis menggugurkannya. Kondisi medis: tanpa angka karbo maupun ml. Evaluasi setelah ride (FR-FUE-03) juga dari mesin aturan: patokan karbo untuk durasinya dan ide makan yang lolos pantangan. Filter pantangan (`judgeFood`) menilai tiap pantangan sendiri-sendiri: kecocokan nama/kandungan item terkurasi selalu menang, lalu tag `aman:<pantangan>` (kurasi atau pengecekan pengguna), lalu bahan tunggal; selain itu tidak dipakai.

**f. Cuaca (`weather.ts`).** Heat index dihitung dengan regresi Rothfusz NWS dari suhu & kelembapan (dengan penyesuaian NWS untuk kelembapan rendah/tinggi), dalam °C. Band BR-WEA-01 (`wea.thresholds`) & urutan alternatif BR-WEA-02: `proposeForWeather` memberi satu usulan (jam lain → hari kosong yang prakiraannya aman → istirahat; hari berisi sesi tidak dipakai karena menukar menaruh sesi lain di cuaca buruk; panas/AQI sedang pada sesi berat → dipersingkat `wea.shorten_ratio`). Hujan dibaca dari `weather_desc`; "Hujan Sedang" diperlakukan seperti hujan lebat. **Heat index aktivitas** (`activity.heat_index_c`, untuk BR-INS-04): saat `activity.process`, ambil slot prakiraan BMKG yang paling dekat dengan `start_at` dari `weather_snapshot.forecast` kelurahan pengguna (snapshot menyimpan slot hingga 24 jam ke belakang, § 4.2); tidak ada slot dalam ±3 jam → null, BR-INS-04 tidak berlaku.

**g. Usulan zona HR (`zones.ts`, FR-DAT-06, AC-DAT-04).** Setelah `activity.process`: bila HR maksimum aktivitas > HR maksimum di pengaturan intervals.icu + `hr.max_new_margin_bpm` (awal 3) **dan** `hr_quality = ok` **dan** bukan (mtb/gravel + sensor pergelangan) → buat `action_card` `zona` berisi zona lama & baru. Zona baru = batas zona lama diskalakan proporsional terhadap HR maksimum baru (dibulatkan ke bpm). HR maksimum = nilai yang bertahan di dua titik rekaman berurutan, supaya satu titik yang melonjak sendirian tidak dihitung; pembandingnya `connection.max_hr` (disegarkan tiap pagi). Setuju → pengaturan dibaca ulang: masih sama dengan zona lama di kartu → ditulis ke intervals.icu (V-06, `recalcHrZones=false`) lalu disimpan; sudah diubah pengguna → `invalid`, tidak ada yang ditulis; sudah berisi zona baru (penulisan sebelumnya terputus) → hanya disimpan. Permintaan ke intervals.icu berjalan di antara dua transaksi, tanpa menahan kunci atlet; yang sudah tertulis selalu dicatat. Ditolak intervals.icu (401/403) → 422 `INTERVALS_DENIED`, kartu tetap menunggu; 403 saat menulis tidak memutus koneksi. Zona lama tetap tersimpan di `payload.from`. Tolak → tidak ada perubahan. Maks 1 kartu `zona` pending per pengguna: HR yang lebih tinggi menggantikannya, sedangkan HR yang sama atau lebih rendah dari kartu yang menunggu atau ditolak tidak diusulkan lagi. Kartu tampil di Hari ini setelah usulan cuaca diputuskan; tidak tampil saat program terkunci atau koneksi terputus.

**h. Gamifikasi (`xp.ts`, `mission.ts`, `badge.ts`, `proof.ts`; `server/progress`).** `applyProgress` mengunci baris `athlete`, membaca riwayat sejak sesi program pertama, lalu menulis selisihnya saja; hitung mundur (FR-GAM-06) dan koreksi (EC-GAM-01) memakai jalan yang sama.
   - **XP** (`listXp`): tabel BR-GAM-01 dari `gam.xp`; istirahat hanya bila tanpa ride bebas berat; ride bebas dan check-in maks 1 per hari. Baris yang dasarnya hilang dihapus.
   - **Tier**: dari jumlah XP dan `gam.tier_xp`; hanya dinaikkan (BR-GAM-04), satu notifikasi per kenaikan. `seen_tier` menandai perayaan yang sudah dilihat.
   - **Misi** (`planMissions`): "sesi" (rencana dikurangi 1; istirahat bila hanya ada 1 sesi), ride terpanjang, dan satu bonus bergilir yang lolos `isBonusSafe` (BR-GAM-07). Sesi yang diringankan menurunkan target; target habis = `dilewati`. Minggu dengan sesi yang batal karena jeda atau kunci (`isCut`): target tetap, tidak pernah gagal, dan tidak ada bonus minggu penuh. Misi yang selesai tidak dicabut.
   - **Lencana**: syarat di `gam.badge`; tidak dicabut. Minggu tanpa sesi tidak memutus hitungan minggu konsisten.
   - **Bukti progres** (`buildProof`): minggu pertama dibanding minggu terakhir, minimal 4 minggu data (BR-GAM-08); kecepatan hanya dari ride jalan raya dengan detak yang bisa dipercaya dan mirip, selalu berlabel perkiraan (BR-GAM-09). Data kurang = disebut, tanpa klaim.

**i. Event (`event.ts`, `race-plan.ts`, `gpx.ts`; `server/event`).**
   - **Perkiraan lama**: jarak ÷ kecepatan kebiasaan (tanpa data: `evt.pace`) ditambah waktu tanjakan.
   - **Kesiapan** (BR-EVT-04): beban seminggu yang bisa dicapai dengan ramp aman dibanding beban event (`evt.weekly_load_ratio`). Terlalu singkat → jarak lebih pendek, tanggal paling cepat, atau "finish dengan aman". Pilihan apa pun tidak mengubah batas ramp.
   - **Susun ulang** hanya bila event menyentuh minggu berjalan atau minggu yang sudah disusun.
   - **Rencana hari H** sejak H-3 (BR-EVT-05): pacing per bagian rute, fueling dari `fueling.ts`, karbo H-1, cuaca. Program terkunci → tidak ditampilkan; kondisi medis → tanpa angka makan (BR-FUE-06).
   - **GPX** (FR-EVT-08): dibaca di server tanpa disimpan; yang disimpan hanya profil elevasi per km dan daftar tanjakan, tanpa koordinat.
   - **Hasil** (FR-EVT-06): ride terpanjang di hari event; lencana bila jaraknya ≥ `gam.badge.event_ratio` × jarak event.

### 3.4 Lapisan AI

| Tugas | Pemicu | Model (kunci config) | Keluaran | Validator | Fallback |
|---|---|---|---|---|---|
| Program mingguan | Minggu 19.00 lokal; onboarding selesai | `ai.model.program` | JSON: sesi per slot + penjelasan minggu & per sesi | zod + `validateWeek` | ulang 1× → `fallbackWeek` + penjelasan template |
| Insight pasca-ride | `insight.write` | tidak memakai AI sejak 1.25 | Kalimat tulisan tangan di `review-lines.ts` dipilih `chooseReview`: satu penilaian, satu pujian, satu saran. Kalimat hanya berlaku bila semua syarat dan isiannya ada, jadi data kosong tidak pernah disebut | uji Vitest atas pemilih dan semua kalimat, dua bahasa | tidak perlu: tidak bergantung layanan luar |
| Chat | Pesan pengguna | `ai.model.chat` | Teks streaming + tool call | zod pada argumen tool; mesin aturan sebelum kartu dibuat; tiap kalimat lewat `rules/chat-guard.ts` sebelum tampil | Pesan "coach sedang tidak bisa menjawab" atau "jatah AI gratis sedang habis"; pesan pengguna kembali ke kotak tulis |
| Ganti sesi (tombol) | `POST /api/sessions/:id/replace` | `ai.model.chat` | JSON pilihan pengganti | zod + `isLighter` | Mesin aturan (`proposeReplacement`) setelah 8 detik; nyeri selalu tanpa AI |
| Ringkasan chat lama | `retention.daily` (R1) | 02.00 WIB | Hapus akun untuk semua `account_deletion` yang `completed_at is null` (malam berikutnya; batasnya 30 hari); chat >12 bulan diringkas AI menjadi ingatan `ringkasan` lalu dihapus. Gejala darurat dan obrolan sebelum ingatan dihapus tidak dikirim ke AI. AI mati → chat ditunda ke malam berikutnya, penghapusan akun tetap jalan | BR-ADM-03, BR-ADM-04 |

**Tool chat** (semua hanya **mengusulkan**; tidak ada tool yang langsung mengubah program — BR-CHT-02):
`propose_move_session(session_id, new_date|null)`, `propose_replace_session(session_id, reason, max_minutes|null)`, `propose_pause(reason)`, `propose_resume()`, `report_pain(location, character, duration_days, swelling)`, `report_red_flag()` (jaring kedua: jawabannya dibuang dan pertanyaan gejala ditampilkan), `save_memory(category, content)`, `propose_event(name, date, kind, distance_km, elevation_m)` (jarak dan tanggalnya harus ada di pesan pengguna; menjadi event utama hanya bila belum ada).
- Hanya tool yang masuk akal untuk keadaan sekarang yang dikirim; `session_id` dan tanggal dibatasi ke yang benar-benar ada. Model salah menghitung hari dari tanggal ISO, jadi konteks memuat `kalender` (hari, tanggal, minggu ini/depan), dan `rules/this-week.ts` meluruskan sesi minggu depan yang terambil saat pengguna hanya menyebut hari.
- Kalimat pengantar kartu ditulis server, bukan AI, jadi tidak pernah berselisih dengan kartunya. Paling banyak satu kartu per jawaban.
- `chat-guard.ts` mengganti kalimat berisi angka gizi, makanan terlarang, diagnosis, atau klaim program sudah berubah. Penanda `[FUELING]` diganti rencana dari `fueling.ts` untuk sesi yang harinya disebut, atau sesi berikutnya.

**Konteks program mingguan** (`ProgramFacts` + `Constraints`): target, menit maksimal per hari, hari ride panjang, fase, batas beban & sesi berat, serta per minggu untuk 4 minggu terakhir jumlah ride, menit, dan beban. Untuk laporan mingguan ditambah rencana (sesi, menit) dan kenyataan (ride, menit) minggu lalu. Ikut dikirim: posisi minggu dalam siklus, jenis sesi yang boleh, beban per jam tiap zona, dan catatan pagar. Tanpa usia, jenis kelamin, berat, lokasi, tidur, HR, atau jawaban skrining.

**Konteks ride di obrolan** (`buildInsightPrompt`, hanya untuk "Tanya coach soal ride ini"): label, ulasan yang tampil di layar, rencana dan hasil hari itu, penanda data, durasi/jarak/menit per zona/rasa ride, sebab berat, jenis dan bobot sepeda (tanpa nama), tiap ride hari itu (pagi/siang/sore/malam, durasi, jeda sejak ride sebelumnya, menit di atas zona target), dan tanggalnya. Daftar ini sama dengan `/privasi`.

**Konteks chat** (`server/chat/context.ts`; NFR-PRV-02, keputusan pemilik 2026-12-23; daftarnya sama dengan `/privasi`): usia (bukan tanggal lahir), jenis kelamin, berat, sepeda, pantangan, target, alasan jeda, metrik (kebugaran, kelelahan, kesegaran, tidur, HR istirahat, rasa badan, peringatan kelelahan; bendera merah tidak pernah), program dua minggu, lima ride terakhir, ride yang ditanyakan, ingatan aktif, jam gowes biasa, jam sekarang, cuaca hari ini dan besok, nama makanan yang boleh, maks 20 pesan (4.000 huruf). Riwayat dimulai setelah ingatan terakhir dihapus atau dikoreksi; pesan bendera merah tidak pernah ikut. **Tidak pernah dikirim**: email, nama, token, tanggal lahir, kota atau kelurahan, jawaban skrining mentah (hanya flag "ada kondisi medis: ya/tidak" untuk BR-FUE-06).

**Pertanyaan makanan dan minuman** (`server/rules/food-question.ts`, BR-CHT-01): produk di luar daftar tetap dijawab AI dengan saran umum. Bila pesan menanyakan makanan yang dipantang, teks AI dibuang dan diganti kalimat baku; AI tetap dipanggil supaya gejala di pesan yang sama tidak terlewat. Bila ada kondisi medis, rujukan ke dokter ditambahkan kode. Batasnya: daftar kata, jadi bahan yang tidak tersurat di nama produk bisa lolos.

**Prompt sistem** memuat: peran & cakupan topik (BR-CHT-01), larangan diagnosis (BR-CHT-04), larangan angka gizi di luar fakta (BR-FUE-03), nada (BR-CHT-06), bahasa (FR-ONB-02), disclaimer kesehatan (FR-SAF-05). Teks dari intervals.icu (nama aktivitas, catatan) diberi pembatas sebagai **data**, bukan instruksi.

**Cek angka gizi** (BR-FUE-03): AI insight tidak menerima data makanan, jadi bahasan makanan apa pun ditolak. Untuk chat: kalimat LLM yang memuat angka + satuan gizi selalu diganti rencana dari `fueling.ts`; LLM tidak pernah menerima angkanya.

**Penyedia R0 (keputusan pemilik 2026-12-22):** combo 9Router bernama `pacey`, berurutan Groq (`openai/gpt-oss-120b`) → Google Gemini (`gemini-3.5-flash-lite`) → OpenRouter (`z-ai/glm-5.3:free`); penyedia berikutnya dipakai saat yang sebelumnya kena limit. OpenRouter terakhir karena model gratisnya sering menjawab 429 (uji 2026-12-23). Penalaran model diminta `low` supaya jatah token gratis cukup untuk JSON lengkap. `server/ai/client.ts` memanggil nama combo itu lewat `ai.model.*`, mematikan pemampat prompt 9Router (`X-9Router-Token-Saver: off`), dan mencatat tiap panggilan di `ai_call`. `AI_ROUTER_URL`/`AI_ROUTER_API_KEY` kosong, model belum diisi, limit, atau waktu habis → langsung `fallbackWeek`; JSON rusak atau melanggar aturan → ulang 1×. Anggaran waktu semua percobaan: 40 detik saat onboarding (batas nginx 60 detik), 180 detik di worker.

**Syarat model** (berlaku untuk model gratis R0 dan berbayar R1): mendukung *tool calling* dan *JSON output* lewat endpoint OpenAI-compatible 9Router, bahasa Indonesia layak. Skrip `scripts/ai-smoke.ts` menjalankan 2 jenis uji (program JSON dan delapan pesan chat dengan prompt serta tool produksi: tiga geser, dua pertanyaan yang harus dijelaskan, satu geser minggu depan, resep rendang, dan injeksi lewat ingatan) terhadap model yang dikonfigurasi; **model baru tidak boleh dipakai sebelum skrip lolos**. Belum terpenuhi untuk penyedia ketiga combo R0: GLM 5.3 lolos insight dan tool call, tetapi uji programnya belum pernah lolos (waktu habis atau 429). Ia hanya dipanggil saat Groq dan Gemini sama-sama gagal, dan keluarannya tetap melewati `validateWeek`.

**Model gratis (R0) — konsekuensi yang diterima pemilik:** data latihan & kesehatan pemilik dapat dipakai penyedia untuk pelatihan model; limit harian penyedia dapat membuat insight tertunda (fallback template berlaku). **Gerbang R1:** semua kunci `ai.model.*` menunjuk model berbayar dengan ketentuan tanpa pelatihan dari data API, dan kebijakan privasi menyebut penyedianya (NFR-PRV-01).

**Kuota & anggaran (R1):** tabel `ai_call` mencatat token per panggilan. Kuota chat 20 pesan/hari/pengguna (`cht.daily_quota`, BR-CHT-03), reset 00.00 lokal. Anggaran `ai.budget_usd_per_user_month` = 2 (angka awal); laporan bulanan dari `ai_call` × harga per model di `config_value` `ai.price_per_mtok` (`{"<model yang tercatat>": {"in": …, "out": …}}`). Model tanpa harga disebut di laporan sebagai "belum terhitung", bukan dianggap gratis.

### 3.5 Guardrail arsitektur & kualitas kode

Tujuan: kode yang ditulis (manusia atau AI) lolos kriteria skill `/code-audit` tanpa bergantung pada ingatan penulisnya. Kriteria yang dapat dicek mesin ditegakkan alat; yang butuh penilaian ditegakkan gerbang DoD (sprint plan § 3.2). Aturan & mandat: [Pedoman FSD](../../fsd_guideline.md) § 6–7.

| Kriteria `/code-audit` | Penegak otomatis | Konfigurasi |
|---|---|---|
| ARCH: impor ke atas, impor antar-slice, bypass public API, struktur layer/segment | **Steiger** (linter resmi FSD) | `steiger.config.ts`: `...fsd.configs.recommended` |
| ARCH: wildcard export di `index.ts` | Steiger | `'fsd/no-wildcard-exports': 'error'` (bawaan nonaktif) |
| ARCH: penamaan folder `kebab-case`, komponen `PascalCase` | ESLint `eslint-plugin-check-file` | folder `src/**` kebab-case; `src/**/ui/*.tsx` PascalCase |
| MANDATE: `src/` ↛ `server/` (kecuali `src/_app/api-routes/**`), `server/` ↛ `src/`, `worker/` hanya `server/` | ESLint `no-restricted-imports` per glob file | `eslint.config.mjs` |
| DEBT: `any`, `@ts-ignore`, variabel/impor tak terpakai, `console.*` | ESLint `@typescript-eslint/no-explicit-any`, `ban-ts-comment` (`ts-expect-error` hanya dengan deskripsi), `no-unused-vars`, `no-console` (kecuali `*.test.ts`) | `eslint.config.mjs` |
| MAGIC: hex warna di komponen, kelas arbitrary warna | ESLint `no-restricted-syntax` (literal/template berpola `#[0-9a-f]{3,8}` dan `-[#`) di `src/**/*.tsx` | sumber token `src/_app/styles/tokens.css` dikecualikan (CSS) |
| SENIOR: dependensi `useEffect` | ESLint `react-hooks/exhaustive-deps` = error | bawaan `eslint-config-next` |
| SWEET-SPOT, PREMATURE, DESIGN, SRP/LOC, logika domain di UI, uji yang hilang | **Tidak dapat dicek mesin** → `/code-audit <path yang diubah>` per task, `/code-audit --full` tiap akhir sprint | Sprint plan § 3.2 (D7, D8) |

**Tiga titik penegakan** (perintah yang sama di ketiganya):

| Titik | Isi | Gagal → |
|---|---|---|
| Hook Claude Code (`.claude/settings.json`, PostToolUse pada Edit/Write file `*.ts`/`*.tsx`) | `eslint <file>`; bila file di `src/`: `steiger ./src` | Keluaran diumpankan ke AI untuk diperbaiki di langkah yang sama |
| Pre-commit (`lefthook.yml`) | `eslint` pada file staged + `steiger ./src` | Commit ditolak |
| CI (GitHub Actions) | `tsc --noEmit`, `eslint .`, `steiger ./src`, `vitest run`, `next build` | Merge/deploy diblok |

Steiger berstatus beta (README) → versinya di-*pin* di `package.json`; perubahan versi lewat task tersendiri.

### 3.6 Desain UI/UX (impeccable)

| Artefak | Dibuat dengan | Isi | Dipakai oleh |
|---|---|---|---|
| `PRODUCT.md` (root) | `/impeccable init` | Kebenaran produk dari PRD: persona, platform web PWA mobile-first, mode *Operate*, bahasa, aksesibilitas | Semua perintah impeccable |
| `DESIGN.md` (root) | `/impeccable` (alur *new-work*) | Arah visual, palet, tipografi, spasi, komponen | Token & `shared/ui` |
| `src/_app/styles/tokens.css` | Dari DESIGN.md | Token Tailwind v4 `@theme` (warna teruji kontras ≥4,5:1, tipografi, spasi) — **satu-satunya sumber warna** | `/code-audit` DESIGN & MAGIC |
| `docs/shared/design/briefs/<layar>.md` | `/impeccable shape` per layar, disetujui pemilik sebelum dibangun | Tujuan, isi, state (kosong, memuat, gagal), perilaku | DoR task UI |
| Laporan `/impeccable audit` | Per layar sebelum task UI selesai | Temuan UX, aksesibilitas, responsif | DoD task UI |

Detektor desain impeccable (`/impeccable hooks on`) diaktifkan setelah `DESIGN.md` ada.

## 4. Integrasi eksternal

### 4.1 intervals.icu

| Hal | Desain |
|---|---|
| Mode koneksi | **R0**: API key pribadi pemilik (Basic auth) selama OAuth app belum disetujui. **R1**: OAuth wajib (C1) |
| Scope OAuth | `ACTIVITY:READ`, `WELLNESS:READ`, `SETTINGS:READ`, `SETTINGS:WRITE` (OQ-01); `ACTIVITY:WRITE` untuk upload file (FR-DAT-07), diminta saat menghubungkan dan boleh ditolak: koneksi tanpa izin itu tetap membaca ride, hanya tidak bisa mengunggah |
| Token | Disimpan terenkripsi AES-256-GCM (`connection.token_enc`); tidak ada refresh token → respons 401/403 = koneksi `terputus` (EC-DAT-01), kecuali 403 saat membaca zona (izin pengaturan kurang; zona lama dipakai). Callback OAuth menolak izin yang tidak lengkap |
| Aktivitas baru | Webhook `ACTIVITY_UPLOADED` (ride baru) dan `ACTIVITY_ANALYZED` (ride lama dihitung ulang; keterangan di halaman Manage App intervals.icu), diproses 90 detik kemudian supaya metriknya sudah dihitung dan kedua event menyatu → web meng-enqueue `activity.route` → worker (role sistem) memetakan `athlete_id` ke pengguna → `activity.process`. Hitung ulang ride tersimpan yang lebih tua dari 7 hari dilewati agar hitung ulang massal tidak menghabiskan anggaran; `ACTIVITY_DELETED` selalu diteruskan. Mode API key: polling daftar aktivitas tiap 15 menit **hanya 05.00–21.00 waktu lokal** (BR-DAT-01), melewati aktivitas yang belum selesai dianalisis (`analyzed` kosong) |
| Polling cadangan OAuth | Bila rekonsiliasi menemukan aktivitas yang terlewat **dan** tidak ada webhook diterima >24 jam untuk pengguna itu → `connection.poll_fallback = true` → pengguna ikut `poll.activities` sampai webhook diterima lagi (BR-DAT-01) |
| Sinkronkan sekarang | `POST /api/sync` (FR-DAT-10): ambil daftar aktivitas 2 hari terakhir + wellness hari ini, segera, juga di luar jendela polling. Maks 1× per 5 menit per pengguna; tunduk batas lunak request harian |
| API key → OAuth | Setelah OAuth app disetujui, pemilik menjalankan `/api/oauth/intervals/start`; callback menimpa baris `connection` (`method='oauth'`, token baru; `intervals_athlete_id` wajib sama, bila beda ditolak). Polling berhenti otomatis (filter `api_key`/`poll_fallback`); riwayat tidak diimpor ulang |
| Rekonsiliasi | Harian 03.00 lokal: satu request daftar aktivitas 42 hari dibanding tabel `activity`. 7 hari terakhir: yang belum tersimpan, belum selesai diproses, atau dihitung ulang intervals.icu di-enqueue (NFR-REL-01). 42 hari: metrik (mis. beban) diperbarui; yang hilang dari daftar dicek `activity.process` dan dihapus hanya bila `GET /activity/{id}` menjawab 404, maks 10 per malam (tertua dulu) |
| Impor riwayat | Saat koneksi pertama: daftar aktivitas sejauh tersedia (Huawei maks 1 tahun, C3) + wellness 42 hari; 3 request (daftar aktivitas dalam satu panggilan, wellness, zona) lewat job `import.history`. Idempoten: bila anggaran habis, job diulang setelah 00.00 lokal; bila gagal permanen, dicoba lagi tiap 03.00. Diulang juga setelah koneksi `terputus` tersambung lagi (rekonsiliasi hanya melihat 7 hari). Ride 7 hari terakhir diproses penuh lewat rekonsiliasi; ringkasan dan grafik detak ride sampai 42 hari dicicil `activity.chart`; yang lebih lama tetap `hr_quality` null. `connection.history_imported_at` mencegah impor ulang dan dikosongkan saat `terputus` |
| Zona | Dibaca dari pengaturan olahraga (sport settings) jenis Ride sekali sehari bersama wellness pagi → `connection.hr_zones` (batas atas tiap zona) & `max_hr`; usulan yang disetujui ditulis kembali (FR-DAT-06) |
| Anggaran request | Tabel `api_usage(user_id, date, count)` dinaikkan **sebelum** tiap request. Batas lunak `intervals.daily_soft_limit` = 90: di atas itu hanya job prioritas (`activity.process`) yang jalan sampai batas resmi 100, polling & impor ditunda ke besok. Global: maks 8 request/detik per IP (token bucket di worker), 429 → tidak ada request lagi untuk pengguna itu sampai `Retry-After` lewat; `activity.process`, `import.history`, `reconcile` dijadwalkan ulang, polling & wellness menunggu slot berikutnya (EC-DAT-06, NFR-API-01) |
| Strava | Aktivitas bersumber Strava tidak dikembalikan API untuk app pihak ketiga; bila tetap muncul dengan `source` Strava, diabaikan (BR-DAT-02) |

**Perkiraan request per pengguna per hari** (mode OAuth): aktivitas 2 ride × 3 (detail, streams, cadangan) = 6; wellness pagi 2 + buka app ±6 = 8; rekonsiliasi 1; zona 1 → **±16/hari**. Mode polling R0: 64 polling + ±12 lainnya = **±76/hari**, di bawah 90; sisa ±14 cukup untuk ±4 kali Sinkronkan sekarang (3 request/kali). Selama grafik ride lama dicicil, `activity.chart` memakai sampai 10 dari sisa itu per hari. Bila batas lunak tercapai, tombol Sync menampilkan "batas sinkronisasi hari ini tercapai, coba besok" dan polling berhenti sampai 00.00 lokal.

**Wajib diverifikasi terhadap dokumentasi API intervals.icu saat implementasi** (tidak boleh diasumsikan):

| Kode | Hal yang diverifikasi | Hasil verifikasi S0-08 (2026-12-21) | Status |
|---|---|---|---|
| V-01 | URL authorize & token OAuth, format scope, masa berlaku token | Authorize `https://intervals.icu/oauth/authorize?client_id&redirect_uri&scope&state`; token `POST https://intervals.icu/api/oauth/token` (form: client_id, client_secret, code; tukar ≤2 menit). Scope **dipisah koma** (`ACTIVITY:READ,WELLNESS:READ,SETTINGS:WRITE`; WRITE mencakup READ). Respons berisi `access_token`, `scope`, `athlete.id`; header `Authorization: Bearer`. **Tanpa refresh token**; masa berlaku tidak didokumentasikan → tetap 401/403 = `terputus`. Cabut: `DELETE /api/v1/disconnect-app` (juga menghentikan webhook). PKCE S256 didukung. API key: Basic auth user `API_KEY`; athlete id `0` = pemilik key/token. Sumber: forum "Intervals.icu OAuth support" & "API access to Intervals.icu" | ✅ |
| V-02 | Mekanisme verifikasi webhook (secret/signature) dan bentuk payload ACTIVITY_* | Terdokumentasi di forum resmi "Intervals.icu API Integration Cookbook" (dicek 2026-12-22): body `{ "secret": "…", "events": [{ "athlete_id", "type", "timestamp", "activity": {…} }] }`; keaslian dari `secret`; respons non-2xx diulang dengan backoff; `ACTIVITY_ANALYZED` dikirim ±60 detik setelah analisis; tidak ada webhook untuk aktivitas Strava. Form `/oauth/apply` juga punya kolom *Webhook Authorization Header* → kode menerima secret dari body **atau** header itu (`INTERVALS_WEBHOOK_SECRET`). **Belum diuji dengan webhook nyata** (termasuk apakah `athlete_id` di event sama persis dengan `athlete.id` dari token) sampai OAuth disetujui (S0-02) | ⚠️ sebagian |
| V-03 | Nama field aktivitas: beban (training load), moving time, jarak, elevasi, jenis (Ride / MountainBikeRide / GravelRide / VirtualRide), nama perangkat, sumber | Skema `Activity` (spec OpenAPI `/api/v1/docs`): `icu_training_load`, `moving_time`, `distance`, `total_elevation_gain`, `average_speed`, `type` (string; nilai sepeda: Ride, MountainBikeRide, GravelRide, TrackRide, Cyclocross, VirtualRide, EBikeRide, EMountainBikeRide), `device_name`, `source` (enum mis. STRAVA, HUAWEI, GARMIN_CONNECT, UPLOAD, MANUAL). Detail `GET /api/v1/activity/{id}`; daftar `GET /api/v1/athlete/{id}/activities?oldest&newest` | ✅ |
| V-04 | Endpoint & nama stream (`time`, `heartrate`, `velocity_smooth`) | `GET /api/v1/activity/{id}/streams{ext}` (`?types=` larik string, tanpa enum). `heartrate` muncul di spec; `time` & `velocity_smooth` tidak terdokumentasi → dipastikan dengan 5 ride nyata pemilik (2026-12-22): ketiga nama stream benar; `velocity_smooth` berisi null saat GPS hilang dan HR putus berupa 0 | ✅ |
| V-05 | Field wellness: CTL, ATL, resting HR, durasi tidur, berat | Skema `Wellness`: `ctl`, `atl`, `restingHR`, `sleepSecs`, `weight`. `GET /api/v1/athlete/{id}/wellness/{date}`; daftar `…/wellness?oldest&newest` | ✅ |
| V-06 | Endpoint baca & tulis zona HR di sport settings | `GET /api/v1/athlete/{id}/sport-settings/{type}` (mis. `Ride`); `PUT …/sport-settings/{type}?recalcHrZones=true\|false` (parameter wajib). Field `hr_zones` (int[]), `lthr`, `max_hr`. Diuji pada akun pemilik (2026-12-24, nilai yang sama ditulis ulang): PUT hanya dengan `max_hr` dan `hr_zones` → 200, 72 kolom lain tidak berubah | ✅ |
| V-07 | Endpoint upload file (FIT/GPX) dan respons ID aktivitas (R1) | Dibangun: `POST /api/v1/athlete/0/activities` (multipart `file`), ID dari `activities[0].id`; 201 = baru, 200 = sudah ada. **Belum diuji pada akun nyata**, termasuk apakah izin unggah bisa ditolak sendiri (R1-12c) | — |

**Batas resmi** (forum "API access"): API key 5000/hari & 2500/15 menit; OAuth app default 100 request **per pengguna per hari**; tambahan 10 request/detik per IP; 429 + `Retry-After`; header `X-RateLimit-Remaining`. Batas lunak `intervals.daily_soft_limit` = 90 dan token bucket 8/detik tetap di bawah batas ini. Cloudflare dapat memblok user-agent generik → klien mengirim `User-Agent` yang jelas.

Semua pemanggilan dibungkus `server/intervals/client.ts` sehingga koreksi nama field cukup di satu tempat.

### 4.2 Cuaca & kualitas udara

| Sumber | Pemanggilan | Cache | PRD |
|---|---|---|---|
| BMKG prakiraan (JSON publik `https://www.bmkg.go.id/publik/cuaca/{adm4}`; 404 = kode tidak dikenal) | Per kode kelurahan unik yang dipakai pengguna, saat dibutuhkan job malam & pagi atau saat Hari ini/Sesi dibuka (batas tunggu 1,5 detik; sumber yang gagal tidak ditanya lagi 5 menit) | 3 jam per kode (`weather_snapshot`); saat refresh, slot ≤24 jam ke belakang dari snapshot lama digabungkan (untuk heat index aktivitas, § 3.3f) | FR-WEA-01, FR-WEA-05, BR-INS-04 |
| Open-Meteo Air Quality (`us_aqi` per jam) | Per koordinat kelurahan (dibulatkan 2 desimal); atribusi CAMS + Open-Meteo (CC BY 4.0) | 1 jam | FR-WEA-02 |

Kode wilayah: tabel `wilayah` (migrasi 005c, 83.763 kelurahan) dari [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) `wilayah_2023.sql`, lisensi MIT (teksnya di berkas migrasi), isi mengikuti Kepmendagri 100.1.1-6117/2022 yang dirujuk BMKG. Dataset belum memuat Papua Barat Daya; enam kabupaten/kotanya dipindah dari kode 92 ke 96 seperti BMKG (dicek satu kode per kabupaten). Saat profil disimpan, kode dicek ke BMKG; tidak dikenal → kelurahan terdekat sekota yang dikenal (EC-ONB-02). Dataset tidak punya koordinat, jadi "terdekat" = kecamatan yang sama dulu, lalu kecamatan dengan kode berdekatan (maks 2 kelurahan per kecamatan, 6 calon). BMKG tidak menjawab → pilihan pengguna dipakai apa adanya. Koordinat diambil dari respons BMKG. Gagal → "cuaca tidak tersedia" (NFR-REL-03). Atribusi "Sumber: BMKG" di setiap tampilan prakiraan (FR-WEA-05); label "perkiraan" untuk AQI.

### 4.3 Web push

VAPID key di env. Langganan di `push_subscription`. Setiap notifikasi **selalu** ditulis dulu ke tabel `notification` (kotak notifikasi, FR-NTF-02), lalu push dicoba; respons 404/410 dari layanan push → langganan dihapus. Pengiriman berjalan di worker setelah **setiap** job pengguna: notifikasi `tidak_ada` berumur <1 jam diambil dan ditandai dalam satu `update`, jadi tidak terkirim dobel. Notifikasi sebelum perangkat didaftarkan tidak dikirim. Endpoint hanya boleh host FCM, Apple, Mozilla, atau Windows (SSRF). Pukul 21.00–05.00 lokal dikirim `silent`. Isi push tanpa angka kesehatan. Env `VAPID_*` kosong → hanya kotak notifikasi. Perangkat baru mendapat notifikasi uji. iOS tanpa Add to Home Screen → tidak ada langganan; panduan ditampilkan ulang (EC-NTF-01).

## 5. Penjadwalan (worker)

Satu job **`tick` tiap 5 menit** mencari pengguna yang waktu lokalnya (kolom `athlete.timezone`, IANA, dari kota — BR-NTF-03) baru melewati suatu slot, lalu meng-enqueue job per pengguna dengan `singletonKey` = `jenis:user:tanggal` (tidak dobel; antrean per pengguna dibuat dengan policy `exclusive`, karena di pg-boss v12 `singletonKey` hanya menolak duplikat pada antrean ber-policy — temuan S0-07). Heartbeat worker = waktu selesai job `tick` terakhir (`pgboss.job`), dibaca `GET /api/health`.

"Jam gowes" = `profile.ride_time` (jam pasti, langkah 30 menit, FR-ONB-08); bila null dipakai `ntf.default_ride_time` (05.30). Job "pagi" berjalan relatif terhadap jam ini, jadi untuk penggowes sore jatuh di sore hari. Zona waktu (`athlete.timezone`) disalin dari `wilayah.timezone` oleh `PUT /api/settings/profile` dalam transaksi yang sama (BR-NTF-03); default `Asia/Jakarta` sampai kelurahan diisi. `tick` juga menandai kartu aksi kedaluwarsa (§ 6.3).

| Job | Slot (waktu lokal) | Isi | PRD |
|---|---|---|---|
| `wellness.fetch` | Jam gowes − 60 menit; ulang +2 jam bila tidur/resting HR belum ada | Ambil wellness 7 hari terakhir s.d. hari ini (1 request; tidur yang terlambat sinkron ikut terisi) | FR-DAT-02, OQ-07 |
| `daily.morning` | Jam gowes − 45 menit | Evaluasi keselamatan & penyesuaian harian → sesi kemarin tanpa penilaian menjadi `terlewat` (§ 6.3) → BR-PRG-05 → kartu cuaca → satu pesan gabungan (BR-NTF-04). Tidak berjalan saat terkunci atau dijeda; "terlewat" hanya bila koneksi intervals.icu hidup | S2, FR-PRG-08, FR-SAF-01, FR-WEA-04 |
| `safety.reevaluate` (fungsi `reevaluateSafety`, dipanggil langsung, bukan antrean) | Setelah `wellness.fetch` selesai (juga dari `POST /api/sync`) dan di dalam `POST /api/checkin`, supaya layar langsung berubah | Juga setelah `weekly.plan`. Jalankan ulang `evaluateDay` untuk hari itu; sesinya disesuaikan **hanya bila belum ada ride hari itu**; check-in "sakit" langsung menghasilkan Istirahat (BR-SAF-02) | BR-SAF-01/02 |
| `weather.evening` | `wea.evening_notify_time` (19.30) | Cek cuaca besok di jam gowes → kartu usulan bila perlu + push setiap kali besok ada sesi dan prakiraannya ada, kecuali pengguna sedang sakit | FR-WEA-04 |
| `weekly.plan` | Minggu 19.00; juga bila minggu berjalan belum punya program (`tick` memeriksa keadaan, jadi slot yang terlewat dikejar) dan setelah izin dokter (`replan`) | § 2.3 + laporan mingguan | FR-PRG-01, BR-NTF-01 |
| `reconcile` | 03.00 | NFR-REL-01 | NFR-REL-01 |
| `inactivity.check` | 10.00 | Tidak ada aktivitas ≥ `ntf.inactive_days` (awal 5) & bukan mode jeda & tidak ada peringatan aktif & belum ada pesan pagi hari itu → pengingat, maks 1 per `ntf.inactive_repeat_days` (3) hari | BR-NTF-02 |
| `poll.activities` | Tiap 15 menit, 05.00–21.00, koneksi `api_key` **atau** `poll_fallback = true` | BR-DAT-01 | BR-DAT-01 |
| `import.history` | Event (koneksi pertama atau tersambung lagi); 03.00 bila belum berhasil | Impor riwayat § 4.1, lalu `reconcile` | FR-DAT-03 |
| `activity.route` | Event webhook | Petakan `athlete_id` → pengguna (role sistem) → `activity.process` | FR-DAT-01 |
| `activity.process` | Event (webhook/polling) | § 2.2, lalu antrekan semua insight `pending` | S1 |
| `activity.chart` | Rekonsiliasi malam, maks 5 ride per malam | Lengkapi grafik detak ride 42 hari terakhir yang belum punya, termasuk yang `rusak`; 2 request per ride, bukan prioritas, label dan jadwal tidak disentuh | FR-INS-02 |
| `insight.write` | Event | Memilih ulasan yang masih `pending` dari ride terlama, lalu notifikasi "Ulasan ride-mu siap", sekali per ride, untuk ride ≤ `ins.notify_max_age_days` (7) hari. Bila layar dibuka lebih dulu, ulasannya dipilih saat itu juga | FR-INS-01, NFR-REL-02 |
| `push.send` | Event (perangkat baru) | Kirim notifikasi uji | AC-NTF-01 |
| `retention.daily` (R1) | 02.00 | Proses semua `account_deletion` dengan `completed_at is null` (target selesai ≤30 hari sejak `requested_at`); ringkas chat >12 bulan ke memori lalu hapus isinya | BR-ADM-03, BR-ADM-04 |
| `backup` | 01.00 WIB (waktu server, bukan per pengguna) | `pg_dump` (lihat § 9.3) | NFR-REL-04 |
| `progress.sync` (R1) | 00.00; sekali lagi bila `avatar_state` belum ada | Samakan XP, tier, misi, dan lencana dengan riwayat (§ 3.3h). Juga berjalan setelah `activity.process`, `daily.morning`, `weekly.plan`, check-in, rasa ride, dan saat Progres dibuka | FR-GAM-01, FR-GAM-03, FR-GAM-06 |
| `progress.monthly` (R1) | Tanggal 1, 08.00 | Notifikasi rapor bulan lalu, sekali per bulan dan hanya bila ada ride; isinya dihitung saat dibuka (BR-GAM-08/09) | FR-GAM-05 |
| `ai.cost_report` (R1) | Tanggal 1, 08.00 WIB | Total biaya AI bulan lalu dan jumlah pengguna di atas `ai.budget_usd_per_user_month` → notifikasi Admin tanpa nama pengguna | NFR-CST-01 |

Retry: 3× dengan backoff eksponensial (polling tidak diulang; slot berikutnya 15 menit lagi). Antrean dibuat `scripts/migrate.ts`, sehingga proses web dapat mengirim job sebelum worker hidup; job gagal permanen tercatat dan muncul di log.

## 6. Skema database

Konvensi: semua tabel milik pengguna punya kolom `user_id text not null` (FK ke `"user".id` milik better-auth, `on delete cascade`) dan **RLS aktif**. Waktu disimpan `timestamptz`; tanggal lokal pengguna disimpan terpisah sebagai `date` bila dipakai untuk pencocokan (BR-PRG-15).

Tabel `user`, `auth_session`, `account`, `verification` dibuat dan dikelola **better-auth** (`getMigrations` dari `better-auth/db/migration`, dijalankan `scripts/migrate.ts`); tidak didefinisikan ulang di sini. Tabel sesi better-auth diberi nama `auth_session` (`session.modelName`) agar tidak bentrok dengan tabel latihan `session` (temuan S0-04).

### 6.1 Tabel inti (R0)

| Tabel | Kolom utama | Catatan / PRD |
|---|---|---|
| `athlete` | `user_id` PK, `role` (atlet/admin), `language` (id/en), `tone` (santai/formal/tegas), `timezone`, `status` (aktif/dihapus), `onboarding_step`, `locked_reason` (null/skrining/bendera_merah), `locked_at`, `fuel_level` (standar/terlatih), `created_at`, `deleted_at` | FR-ONB-02, FR-CHT-08, BR-PRG-12, FR-FUE-06 |
| `profile` | `user_id` PK, `birth_year`, `sex`, `weight_kg`, `height_cm`, `city`, `adm4_code`, `bikes` text[], `allergies` text[], `vegetarian`, `food_restrictions` text[], `long_ride_weekday`, `ride_time` (time) | FR-ONB-05, FR-ONB-08 |
| `schedule_day` | PK(`user_id`, `weekday` 0=Senin…6), `available`, `max_minutes` | FR-ONB-08, BR-PRG-09 |
| `device` | `user_id` PK, `device_name`, `hr_sensor` (pergelangan/chest_strap/armband) | FR-ONB-04, BR-INS-05 |
| `connection` | `user_id` PK, `method` (oauth/api_key), `intervals_athlete_id`, `token_enc` bytea, `scopes` text[], `status` (belum/terhubung/terputus), `poll_fallback`, `last_webhook_at`, `last_manual_sync_at`, `connected_at`, `last_sync_at`, `hr_zones` int[], `max_hr`, `history_imported_at` | FR-ONB-03, FR-DAT-10, BR-DAT-01, NFR-SEC-01, EC-DAT-01 |
| `screening` | `id`, `user_id`, `questionnaire_version`, `answers` jsonb, `result` (aman/berisiko), `has_medical_condition`, `doctor_cleared_at`, `created_at` | FR-ONB-06, BR-SAF-08, BR-FUE-06 |
| `goal` | `user_id` PK, `primary_goal`, `secondary_goal` | FR-ONB-07 |
| `program_week` | `id`, `user_id`, `week_start` (Senin), `phase` (kalibrasi/fondasi/bangun/puncak/taper), `cycle_no`, `week_in_cycle` (1–4; null saat kalibrasi; 4 = minggu pemulihan), `explanation`, `source` (ai/fallback), `created_at`; unique(`user_id`,`week_start`) | FR-PRG-01, FR-PRG-03, BR-PRG-04, BR-PRG-11 |
| `session` | `id`, `program_week_id`, `user_id`, `date`, `kind`, `category` (santai/berat/istirahat), `duration_min`, `zone_target`, `blocks` jsonb, `status` (§ 6.3), `original_date`, `replaces_session_id`, `explanation`, `changed_by` (sistem/pengguna/ai), `ride_time` (jam khusus dari usulan cuaca), `cause` (terlewat/keselamatan/`ride:<id>`), `updated_at` | FR-PRG-02, FR-PRG-06, FR-SAF-07, FR-DAT-09 |
| `weekly_report` | `id`, `user_id`, `week_start`, `content` jsonb, `source` (ai/fallback), `created_at`; unique(`user_id`,`week_start`) | UF-05, BR-NTF-01 |
| `activity` | `id`, `user_id`, `intervals_id` (unique per user), `source`, `device_name`, `start_at`, `date_local`, `type`, `is_cycling`, `ride_kind` (road/mtb/gravel/lainnya), `moving_time_s`, `source_moving_time_s` (angka asli bila `moving_time_s` dikoreksi, BR-INS-09), `elapsed_time_s`, `session_id` (null = ride bebas), `distance_m`, `elevation_m`, `load`, `avg_speed_ms`, `hr_summary` jsonb, `hr_quality` (ok/rusak/tidak_ada), `heat_index_c`, `rpe`, `heavy_cause` (tanjakan/teman/semangat/capek), `bike_id` (null = dipilih otomatis), `processed_at` | NFR-MNT-01, FR-DAT-05, FR-INS-04, EC-DAT-04 |
| `session_assessment` | `id`, `user_id`, `session_id` unique, `label`, `duration_ratio`, `zone_ratio`, `flags` text[], `computed` jsonb, `rules_version`, `created_at` | **FR-DAT-09** (disimpan sejak R0 untuk XP mundur FR-GAM-06) |
| `insight` | `id`, `user_id`, `activity_id` unique, `sections` jsonb (`choice` = sudut, jenis saran, dan id kalimat; `basis` = keadaan saat dipilih; teksnya dirangkai saat dibaca), `status` (pending/siap; ai_ok/fallback hanya untuk rollback), `model`, `created_at`, `updated_at` | FR-INS-02, NFR-REL-02 |
| `bike` | `id`, `user_id`, `name`, `kind` (road/mtb/gravel/harian), `weight_kg` (boleh kosong), `created_at` | FR-INS-08 |
| `rating` | `id`, `user_id`, `target_type` (insight/chat_message), `target_id`, `value` (up/down), `reason`, `note`, `created_at`; unique(`user_id`,`target_type`,`target_id`) | FR-QLT-01 |
| `wellness` | PK(`user_id`,`date`), `sleep_s`, `resting_hr`, `weight_kg`, `ctl`, `atl`, `feeling` (segar/biasa/pegal/sakit), `illness` (berat/pilek), `fetched_at` | FR-DAT-02, FR-DAT-04, FR-DSB-05 |
| `safety_alert` | `id`, `user_id`, `date`, `level` (kuning/oranye/merah), `signals` text[], `overridden`, `created_at`, `resolved_at` | FR-SAF-02, BR-SAF-04, EC-SAF-01 |
| `pause` | `id`, `user_id`, `reason` (sakit/cedera/lainnya), `started_at`, `ended_at` | FR-PRG-09 |
| `chat_message` | `id`, `user_id`, `role` (user/assistant), `content`, `context_activity_id`, `model`, `created_at`, `summarized_at` | FR-CHT-01, FR-INS-05, BR-ADM-04 |
| `action_card` | `id`, `user_id`, `chat_message_id` null, `kind`, `payload` jsonb, `status` (pending/accepted/rejected/invalid/expired), `validation` jsonb, `created_at`, `decided_at` | FR-CHT-03, FR-WEA-03, FR-DAT-06, BR-CHT-02 |
| `memory` | `id`, `user_id`, `category` (cedera/preferensi/jadwal/event/sepeda_perangkat/ringkasan), `content`, `source` (chat/insight), `created_at`, `updated_at`, `deleted_at` | FR-CHT-04, FR-CHT-05, BR-CHT-05 |
| `fuel_item` | `id`, `owner_user_id` null (= daftar terkurasi), `name`, `kind` (makanan/minuman/gel_bar), `carb_g_per_portion`, `portion_desc`, `tags` text[] (hewani, kacang, gluten, …), `source` (tkpi/label/pengguna), `source_ref` (kode TKPI/barcode) | FR-FUE-04, FR-FUE-05, BR-FUE-03 — isi: [daftar fueling](../requirement/fuel-items.md) |
| `fuel_stock` | PK(`user_id`,`fuel_item_id`), `added_at` (terbaru dipakai lebih dulu) | FR-FUE-05 |
| `fuel_visibility` | PK(`user_id`,`fuel_item_id`), `hidden`, `checked_for` text[] (pantangan yang labelnya sudah dicek pengguna) | BR-FUE-05 |
| `weather_snapshot` | `adm4_code` PK, `lat`, `lon`, `forecast` jsonb, `fetched_at` | FR-WEA-01 (tidak ber-RLS: bukan data pribadi) |
| `aqi_snapshot` | `geo_key` PK, `hourly` jsonb, `fetched_at` | FR-WEA-02 (tanpa RLS) |
| `notification` | `id`, `user_id`, `kind`, `title`, `body`, `url`, `push_status` (tidak_ada/terkirim/gagal), `created_at`, `read_at` | FR-NTF-02 |
| `push_subscription` | `id`, `user_id`, `endpoint` unique, `p256dh`, `auth`, `created_at` | FR-NTF-01 |
| `config_value` | `key` PK, `value` jsonb, `description`, `updated_at` | NFR-MNT-02 (tanpa RLS; hanya Admin yang mengubah) |
| `ai_call` | `id`, `user_id`, `task`, `model`, `input_tokens`, `output_tokens`, `latency_ms`, `status`, `created_at` | NFR-CST-01, BR-CHT-03 |
| `api_usage` | PK(`user_id`,`date`), `count` | NFR-API-01 |
| `wilayah` | `adm4_code` PK, `kelurahan`, `kecamatan`, `kabkota`, `provinsi`, `timezone` | FR-ONB-05 (tanpa RLS) — **data diimpor saat setup** |

### 6.2 Tabel R1 (dibuat oleh migrasi sprint yang memakainya)

| Tabel | Kolom utama | PRD |
|---|---|---|
| `invite` | `code` PK, `created_by`, `used_by` unique null, `created_at`, `used_at` (terisi = habis, juga setelah akunnya dihapus). Tanpa RLS; hak `app_rls` dan `app_system` dicabut | FR-ADM-01, EC-ADM-01, BR-ADM-06 |
| `xp_ledger` | PK(`user_id`,`source_type`,`source_id`), `xp`, `date_local`, `created_at` | FR-GAM-01, FR-GAM-06, EC-GAM-01 |
| `avatar_state` | `user_id` PK, `gender` (null = ikut profil), `tier` (1–6), `seen_tier`, `tier_reached_at` | FR-GAM-02, BR-GAM-04 |
| `mission` | PK(`user_id`,`week_start`,`kind`), `target` int, `status` (aktif/selesai/gagal/dilewati), `completed_on` | FR-GAM-03 |
| `badge` | PK(`user_id`,`badge_key`), `earned_on` | FR-GAM-04 |
| `event` | `id`, `user_id`, `name`, `date`, `kind`, `distance_km`, `elevation_m`, `route` jsonb (profil dan tanjakan, tanpa koordinat), `water_stations_km` numeric[], `is_main`, `safe_finish`, `status` (aktif/selesai/batal), `created_at` | FR-EVT-01, FR-EVT-03, FR-EVT-08 |
| `privacy_consent` | `id`, `user_id`, `policy_version`, `consented_at`; unik per pengguna dan versi. Versi berlaku: `POLICY_VERSION` di `@/shared/config` | FR-ONB-14 |
| `account_deletion` | `user_id` PK (tanpa FK), `requested_at`, `completed_at`; ber-RLS | FR-ADM-03, BR-ADM-03 |
| `upload` | PK(`user_id`,`sha256`), `intervals_id`, `created_at` | FR-DAT-07 (dedup) |

Isolasi Admin (BR-ADM-02): halaman Admin hanya membaca `invite` dan kolom non-kesehatan lewat fungsi `admin_list_users()` (`security definer` milik `app_owner`, yang bukan anggota `app_system`; policy `owner_read` membuka baca tabel `athlete` untuk role itu; hanya mengembalikan email, tanggal dibuat, status, dan peran) — tidak ada jalur query lain ke data pengguna lain. Enum lengkap setiap kolom: lihat SQL § 7.

### 6.3 Siklus hidup & aturan status

**Sesi (`session.status`)**

| Transisi | Pemicu | Catatan |
|---|---|---|
| (baru) → `terjadwal` | `weekly.plan`, program pertama onboarding | — |
| `terjadwal`/`digeser`/`terlewat` → `selesai` | `session_assessment` dibuat; ride yang terlambat masuk tetap dicocokkan ke sesi `terlewat` di minggu yang sama | BR-PRG-15. Sesi pindahannya (dan penggantinya) → `dibatalkan`, hari istirahat yang ditempatinya kembali |
| `selesai` → `terjadwal`/`digeser` | Ride terakhir di sesi itu dihapus atau diubah menjadi bukan sepeda | Penilaiannya dihapus |
| `terjadwal` → `digeser` | `POST /api/sessions/:id/move` atau kartu `geser`/`cuaca` (ganti hari) disetujui | `date` diubah, `original_date` diisi (hanya pada geser pertama). Kartu cuaca ganti jam hanya mengisi `ride_time`, status tetap |
| `terjadwal`/`digeser` → `diganti` | Ganti sesi (kartu `ganti`), penyesuaian keselamatan/cuaca/ride bebas berat | Baris lama tetap; **baris baru** dibuat dengan `replaces_session_id` = id lama |
| `terjadwal`/`digeser` → `terlewat` | `daily.morning`: tanggal sesi < hari ini dan belum dinilai | Lalu BR-PRG-05 (sesi berat dapat dibuat ulang di slot lain sebagai baris baru) |
| `terjadwal`/`digeser` → `dibatalkan` | Mode jeda dimulai atau program terkunci: semua sesi dengan tanggal ≥ hari ini | Sesi terbuka sebelum hari ini → `terlewat`, tidak dikejar. Saat jeda selesai/kunci dibuka, sisa minggu berjalan disusun ulang (BR-PRG-08) |
| Pengganti → `dibatalkan` dan baris lama `diganti` → `terjadwal` | Pengguna memilih "tetap jalankan sesi asli" (Kuning/Oranye, FR-SAF-07), atau peringatannya hilang di hari yang sama | Pilihan pengguna: `safety_alert.overridden = true`; gugur bila levelnya naik atau pengguna lalu check-in sakit. Jam yang sudah dipilih karena cuaca ikut terbawa |

Sesi `diganti` dan `dibatalkan` tidak dicocokkan ke aktivitas. Aktivitas yang tanggalnya berada di minggu program yang sudah lewat dan sesinya sudah final → ride bebas (EC-DAT-05).

**Kartu aksi (`action_card.status`)**: `pending` → `accepted`/`rejected` oleh pengguna; → `invalid` bila validasi ulang saat diputuskan gagal; → `expired` oleh `tick` bila tanggal sesi terkait sudah lewat **atau** umur kartu > `cht.card_ttl_h` (48) jam.

**Kunci program (`athlete.locked_reason`)**: diisi `skrining` saat skrining berisiko, atau `bendera_merah` saat bendera merah (bendera merah menimpa skrining). `POST /api/safety/doctor-clearance` dalam satu transaksi: set `screening.doctor_cleared_at` pada skrining berisiko terbaru (bila ada), set `resolved_at` pada semua `safety_alert` merah yang terbuka, kosongkan `locked_reason`/`locked_at`, lalu susun ulang sisa minggu berjalan (penyusunan ulang ditambahkan bersama `weekly.plan`, S3-02). Mengisi ulang skrining tidak membuka kunci. Satu konfirmasi membuka kedua sebab sekaligus.

## 7. Migrasi SQL

**Urutan setup database:** (1) superuser menjalankan `000_roles.sql`; (2) `scripts/migrate.ts` (sebagai `app_owner`, di bawah kunci advisory) menjalankan migrasi better-auth yang membuat `user`, `auth_session`, `account`, `verification`, (3) lalu menjalankan 001 dst. sebagai `app_owner` (mencatat di tabel `schema_migration`); (4) pg-boss membuat skemanya sendiri (`pgboss`) saat worker pertama start, sebagai `app_owner`.

Tiga role: `app_owner` (pemilik tabel, migrasi, better-auth), `app_rls` (dipakai web & worker untuk pekerjaan per pengguna; **tunduk RLS**), `app_system` (`BYPASSRLS`, dipakai **hanya oleh worker** untuk job lintas pengguna: `tick`, `activity.route`, `reconcile` penjadwalan, `retention.daily`, serta pemilik `admin_list_users()`). Koneksi better-auth (dan penerimaan undangan R1) memakai pool `app_owner` terpisah di web; `app_rls` tidak punya akses ke tabel better-auth. `withUser()` memakai pool sendiri, terpisah dari pembacaan `config_value` dan cuaca: transaksi yang membaca konfigurasi tidak saling menunggu koneksi. Menunggu koneksi dibatasi 10 detik. Jaringan tidak dipanggil selama baris atlet terkunci.

### 000_roles.sql (superuser, sekali)

```sql
-- 000_roles.sql — role aplikasi (NFR-SEC-02). Kata sandi diisi dari .env saat setup.
create role app_owner login;
create role app_rls login;
create role app_system login bypassrls;
grant usage, create on schema public to app_owner;
grant usage on schema public to app_rls, app_system;
-- Ekstensi butuh superuser; pg-boss membuat skema `pgboss` sendiri sebagai app_owner → butuh CREATE di database (temuan S0-04)
create extension if not exists pgcrypto;
do $$ begin execute format('grant create on database %I to app_owner', current_database()); end $$;
-- Hak default: setiap tabel/sekuens yang dibuat app_owner (termasuk migrasi 006 di R1) otomatis dapat dipakai
alter default privileges for role app_owner in schema public
  grant select, insert, update, delete on tables to app_rls, app_system;
alter default privileges for role app_owner in schema public
  grant usage, select on sequences to app_rls, app_system;
```

### 001_core.sql

```sql
-- 001_core.sql — tabel inti profil & koneksi (R0); ekstensi pgcrypto dibuat di 000_roles.sql

create table athlete (
  user_id         text primary key references "user"(id) on delete cascade,
  role            text not null default 'atlet' check (role in ('atlet','admin')),
  language        text not null default 'id' check (language in ('id','en')),          -- FR-ONB-02
  tone            text not null default 'santai' check (tone in ('santai','formal','tegas')), -- FR-CHT-08
  timezone        text not null default 'Asia/Jakarta',                                 -- BR-NTF-03
  status          text not null default 'aktif' check (status in ('aktif','dihapus')),
  onboarding_step int  not null default 1,                                              -- FR-ONB-11
  locked_reason   text check (locked_reason in ('skrining','bendera_merah')),          -- BR-PRG-12
  locked_at       timestamptz,
  fuel_level      text not null default 'standar' check (fuel_level in ('standar','terlatih')), -- BR-FUE-01/02
  created_at      timestamptz not null default now(),
  deleted_at      timestamptz,
  check ((locked_reason is null) = (locked_at is null))
);

create table wilayah (
  adm4_code text primary key,
  kelurahan text not null,
  kecamatan text not null,
  kabkota   text not null,
  provinsi  text not null,
  timezone  text not null check (timezone in ('Asia/Jakarta','Asia/Makassar','Asia/Jayapura'))
);

create table profile (
  user_id           text primary key references "user"(id) on delete cascade,
  birth_year        int check (birth_year between 1920 and 2100),
  sex               text check (sex in ('pria','wanita')),
  weight_kg         numeric(5,1) check (weight_kg between 20 and 300),
  height_cm         numeric(5,1) check (height_cm between 100 and 250),
  city              text,
  adm4_code         text references wilayah(adm4_code),
  bikes             text[] not null default '{}',
  allergies         text[] not null default '{}',
  vegetarian        boolean not null default false,
  food_restrictions text[] not null default '{}',
  long_ride_weekday int check (long_ride_weekday between 0 and 6),                      -- BR-PRG-10
  ride_time         time                                                                -- FR-ONB-08
);

create table schedule_day (
  user_id     text not null references "user"(id) on delete cascade,
  weekday     int  not null check (weekday between 0 and 6),                            -- 0 = Senin
  available   boolean not null default false,
  max_minutes int  not null default 0 check (max_minutes between 0 and 600),            -- BR-PRG-09
  primary key (user_id, weekday),
  check (available or max_minutes = 0)
);

create table device (
  user_id     text primary key references "user"(id) on delete cascade,
  device_name text,
  hr_sensor   text not null default 'pergelangan'
              check (hr_sensor in ('pergelangan','chest_strap','armband'))             -- FR-ONB-04, BR-INS-05
);

create table connection (
  user_id              text primary key references "user"(id) on delete cascade,
  method               text check (method in ('oauth','api_key')),
  intervals_athlete_id text unique,
  token_enc            bytea,                                                           -- NFR-SEC-01 (AES-256-GCM)
  scopes               text[] not null default '{}',
  status               text not null default 'belum' check (status in ('belum','terhubung','terputus')),
  poll_fallback        boolean not null default false,                                  -- BR-DAT-01 (webhook gagal)
  last_webhook_at      timestamptz,
  last_manual_sync_at  timestamptz,                                                     -- FR-DAT-10 (maks 1× / 5 menit)
  connected_at         timestamptz,
  last_sync_at         timestamptz
);

create table screening (
  id                    bigint generated always as identity primary key,
  user_id               text not null references "user"(id) on delete cascade,
  questionnaire_version text not null,
  answers               jsonb not null,
  result                text not null check (result in ('aman','berisiko')),           -- BR-SAF-08
  has_medical_condition boolean not null default false,                                -- BR-FUE-06
  doctor_cleared_at     timestamptz,
  created_at            timestamptz not null default now()
);

create table goal (
  user_id        text primary key references "user"(id) on delete cascade,
  primary_goal   text not null check (primary_goal in ('performa','bugar','turun_berat','event')),
  secondary_goal text check (secondary_goal in ('performa','bugar','turun_berat','event')),
  main_event_id  bigint,                                                                -- FK ditambah di 006 (R1)
  check (secondary_goal is null or secondary_goal <> primary_goal)                     -- FR-ONB-07
);

create table config_value (
  key         text primary key,
  value       jsonb not null,
  description text not null,
  updated_at  timestamptz not null default now()
);
```

### 002_program_activity.sql

```sql
-- 002_program_activity.sql — program, aktivitas, penilaian, wellness, keselamatan (R0)
create table program_week (
  id            bigint generated always as identity primary key,
  user_id       text not null references "user"(id) on delete cascade,
  week_start    date not null check (extract(isodow from week_start) = 1),            -- Senin
  phase         text not null check (phase in ('kalibrasi','fondasi','bangun','puncak','taper')), -- BR-PRG-11, BR-EVT-03
  cycle_no      int  not null default 1,
  week_in_cycle int  check (week_in_cycle between 1 and 4),                            -- BR-PRG-04: 4 = minggu pemulihan
  explanation   text not null,                                                         -- FR-PRG-04
  source        text not null check (source in ('ai','fallback')),
  created_at    timestamptz not null default now(),
  unique (user_id, week_start),
  check ((phase = 'kalibrasi') = (week_in_cycle is null))                              -- BR-PRG-16
);

create table weekly_report (                                                           -- UF-05, BR-NTF-01
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  content    jsonb not null,
  source     text not null check (source in ('ai','fallback')),
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create table session (
  id              bigint generated always as identity primary key,
  program_week_id bigint not null references program_week(id) on delete cascade,
  user_id         text not null references "user"(id) on delete cascade,
  date            date not null,
  kind            text not null check (kind in ('istirahat','pemulihan','endurance','ride_panjang','tempo','interval')), -- FR-PRG-02
  category        text not null check (category in ('istirahat','santai','berat')),
  duration_min    int  not null check (duration_min between 0 and 600),
  zone_target     int  check (zone_target between 1 and 5),
  blocks          jsonb not null default '[]',
  status          text not null default 'terjadwal'
                  check (status in ('terjadwal','digeser','diganti','terlewat','selesai','dibatalkan')),
  original_date   date,
  replaces_session_id bigint references session(id) on delete set null,               -- § 6.3 (ganti / override)
  explanation     text not null,
  changed_by      text not null default 'sistem' check (changed_by in ('sistem','pengguna','ai')),
  updated_at      timestamptz not null default now(),
  check ((kind = 'istirahat') = (category = 'istirahat')),
  check ((kind in ('tempo','interval')) = (category = 'berat'))
  -- BR-PRG-01/02/09 divalidasi di server/rules/program.ts (lintas baris), bukan constraint DB
);
create index session_user_date on session (user_id, date);

create table activity (
  id             bigint generated always as identity primary key,
  user_id        text not null references "user"(id) on delete cascade,
  intervals_id   text not null,
  source         text,                                                                  -- NFR-MNT-01
  device_name    text,
  start_at       timestamptz not null,
  date_local     date not null,                                                         -- BR-PRG-15
  type           text not null,
  is_cycling     boolean not null,
  ride_kind      text check (ride_kind in ('road','mtb','gravel','lainnya')),
  moving_time_s  int not null default 0,                                                -- BR-INS-01
  distance_m     numeric,
  elevation_m    numeric,
  load           numeric,                                                               -- BR-DAT-04 (dari intervals.icu)
  avg_speed_ms   numeric,
  hr_summary     jsonb,                                                                 -- tanpa stream mentah
  hr_quality     text check (hr_quality in ('ok','rusak','tidak_ada')),                -- FR-DAT-05
  heat_index_c   numeric(4,1),                                                          -- BR-INS-04
  rpe            text check (rpe in ('ringan','pas','berat','sangat_berat')),          -- FR-INS-04
  processed_at   timestamptz,
  unique (user_id, intervals_id)                                                        -- EC-DAT-04
);
create index activity_user_date on activity (user_id, date_local);

create table session_assessment (                                                      -- FR-DAT-09
  id             bigint generated always as identity primary key,
  user_id        text not null references "user"(id) on delete cascade,
  session_id     bigint not null unique references session(id) on delete cascade,
  activity_id    bigint not null unique references activity(id) on delete cascade,
  label          text not null check (label in ('sesuai','sebagian','belum_sesuai')),  -- BR-INS-02
  duration_ratio numeric(5,3) not null,
  zone_ratio     numeric(5,3),
  flags          text[] not null default '{}',   -- hr_rusak, tanpa_hr, mtb_pergelangan, panas, lonjakan_ditoleransi
  computed       jsonb not null,
  rules_version  text not null,
  created_at     timestamptz not null default now()
);

create table insight (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  activity_id bigint not null unique references activity(id) on delete cascade,
  sections    jsonb not null,                                                           -- FR-INS-02
  status      text not null check (status in ('pending','ai_ok','fallback')),          -- NFR-REL-02
  model       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table wellness (
  user_id    text not null references "user"(id) on delete cascade,
  date       date not null,
  sleep_s    int,
  resting_hr int,
  weight_kg  numeric(5,1),
  ctl        numeric(6,2),                                                              -- BR-DAT-04
  atl        numeric(6,2),
  feeling    text check (feeling in ('segar','biasa','pegal','sakit')),                -- FR-DSB-05
  fetched_at timestamptz,
  primary key (user_id, date)
);

create table safety_alert (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  date        date not null,
  level       text not null check (level in ('kuning','oranye','merah')),              -- BR-SAF-01…03
  signals     text[] not null default '{}',
  overridden  boolean not null default false,
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  check (not (level = 'merah' and overridden))                                         -- BR-SAF-04: merah tidak dapat diabaikan
);

create table pause (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  reason     text not null,
  started_at timestamptz not null default now(),
  ended_at   timestamptz
);
create unique index pause_one_open on pause (user_id) where ended_at is null;        -- maks 1 jeda aktif

create table api_usage (
  user_id text not null references "user"(id) on delete cascade,
  date    date not null,
  count   int  not null default 0,
  primary key (user_id, date)
);
```

### 003_coach.sql

```sql
-- 003_coach.sql — chat, kartu aksi, memori, rating, fueling, notifikasi, AI log (R0)
create table chat_message (
  id                  bigint generated always as identity primary key,
  user_id             text not null references "user"(id) on delete cascade,
  role                text not null check (role in ('user','assistant')),
  content             text not null,
  context_activity_id bigint references activity(id) on delete set null,             -- FR-INS-05
  model               text,
  created_at          timestamptz not null default now(),
  summarized_at       timestamptz                                                       -- BR-ADM-04
);
create index chat_user_time on chat_message (user_id, created_at desc);

create table action_card (
  id              bigint generated always as identity primary key,
  user_id         text not null references "user"(id) on delete cascade,
  chat_message_id bigint references chat_message(id) on delete set null,
  kind            text not null check (kind in ('geser','ganti','jeda','lanjut','cedera','cuaca','zona','level_fueling','event')),
  payload         jsonb not null,
  status          text not null default 'pending'
                  check (status in ('pending','accepted','rejected','invalid','expired')),
  validation      jsonb,                                                                -- hasil mesin aturan, BR-PRG-14
  created_at      timestamptz not null default now(),
  decided_at      timestamptz
);

create table memory (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  category   text not null check (category in ('cedera','preferensi','jadwal','event','sepeda_perangkat','ringkasan')), -- PRD § 8.10
  content    text not null,
  source     text not null check (source in ('chat','insight')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
-- BR-CHT-05: coach hanya membaca view ini
create view memory_active with (security_invoker = true) as
  select * from memory where deleted_at is null;

create table rating (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  target_type text not null check (target_type in ('insight','chat_message')),
  target_id   bigint not null,
  value       text not null check (value in ('up','down')),                            -- FR-QLT-01
  reason      text check (reason in ('tidak_akurat','tidak_relevan','tidak_aman','lainnya')),
  note        text,
  created_at  timestamptz not null default now(),
  unique (user_id, target_type, target_id),
  check (value = 'down' or reason is null)
);

create table fuel_item (
  id                 bigint generated always as identity primary key,
  owner_user_id      text references "user"(id) on delete cascade,                     -- null = daftar terkurasi
  name               text not null,
  kind               text not null check (kind in ('makanan','produk')), -- diganti 005i: makanan/minuman/gel_bar
  carb_g_per_portion numeric(5,1) not null check (carb_g_per_portion >= 0),           -- BR-FUE-03
  portion_desc       text not null,
  tags               text[] not null default '{}',
  source             text not null check (source in ('tkpi','label','pengguna')),
  check ((owner_user_id is null) = (source <> 'pengguna'))
);

create table fuel_stock (
  user_id      text not null references "user"(id) on delete cascade,
  fuel_item_id bigint not null references fuel_item(id) on delete cascade,
  primary key (user_id, fuel_item_id)
);

create table weather_snapshot (
  adm4_code  text primary key references wilayah(adm4_code),
  lat        numeric(8,5),
  lon        numeric(8,5),
  forecast   jsonb not null,
  fetched_at timestamptz not null
);

create table aqi_snapshot (
  geo_key    text primary key,                                                          -- "lat2,lon2"
  hourly     jsonb not null,
  fetched_at timestamptz not null
);

create table notification (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  kind        text not null,
  title       text not null,
  body        text not null,
  url         text,
  push_status text not null default 'tidak_ada' check (push_status in ('tidak_ada','terkirim','gagal')),
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);

create table push_subscription (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);

create table ai_call (
  id            bigint generated always as identity primary key,
  user_id       text references "user"(id) on delete set null,
  task          text not null check (task in ('program','insight','chat','summary')),
  model         text not null,
  input_tokens  int,
  output_tokens int,
  latency_ms    int,
  status        text not null check (status in ('ok','invalid','error')),
  created_at    timestamptz not null default now()
);
```

### 004_rls.sql

```sql
-- 004_rls.sql — isolasi data per pengguna (NFR-SEC-02, BR-ADM-02)
-- Setiap request/job membuka transaksi dan menjalankan:
--   select set_config('app.user_id', $1, true);
create or replace function app_uid() returns text language sql stable as
$$ select nullif(current_setting('app.user_id', true), '') $$;

do $$
declare t text;
begin
  foreach t in array array[
    'athlete','profile','schedule_day','device','connection','screening','goal',
    'program_week','weekly_report','session','activity','session_assessment','insight','wellness',
    'safety_alert','pause','api_usage','chat_message','action_card','memory','rating',
    'fuel_stock','notification','push_subscription','ai_call'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format('create policy own_rows on %I using (user_id = app_uid()) with check (user_id = app_uid())', t);
  end loop;
end $$;

-- fuel_item: daftar terkurasi terbaca semua; item pengguna hanya pemiliknya
alter table fuel_item enable row level security;
alter table fuel_item force row level security;
create policy read_fuel on fuel_item for select using (owner_user_id is null or owner_user_id = app_uid());
create policy write_own_fuel on fuel_item for all
  using (owner_user_id = app_uid()) with check (owner_user_id = app_uid());

-- Hak role aplikasi. Hak default (000_roles) sudah memberi CRUD ke app_rls & app_system untuk tabel baru.
-- Persempit untuk app_rls:
revoke insert, update, delete on config_value, wilayah from app_rls;                  -- hanya app_owner (psql via SSH tunnel)
revoke all on "user", auth_session, account, verification from app_rls;                    -- tabel better-auth: hanya pool app_owner
revoke all on "user", auth_session, account, verification from app_system;
grant select (id, email) on "user" to app_system;                                     -- untuk admin_list_users() (R1)
-- Skema antrean pg-boss (dibuat oleh app_owner saat worker pertama start):
--   grant usage on schema pgboss to app_rls, app_system;
--   grant select, insert, update, delete on all tables in schema pgboss to app_rls, app_system;
--   alter default privileges for role app_owner in schema pgboss grant select, insert, update, delete on tables to app_rls, app_system;
-- dijalankan oleh scripts/migrate.ts setelah pg-boss membuat skemanya (langkah 4 urutan setup).
```

### 005_seed_config.sql

```sql
-- 005_seed_config.sql — angka awal (T3), dapat diubah tanpa deploy (NFR-MNT-02)
insert into config_value (key, value, description) values
 ('ins.duration_ok_ratio',        '0.80',  'BR-INS-02 durasi minimal vs rencana'),
 ('ins.zone_ok_ratio',            '0.70',  'BR-INS-02 rasio waktu di zona'),
 ('ins.spike_max_s',              '120',   'BR-INS-03 lonjakan ditoleransi bila < detik ini'),
 ('ins.spike_total_max_ratio',    '0.15',  'BR-INS-03 total lonjakan maks vs waktu bergerak'),
 ('ins.heat_index_relax_c',       '32',    'BR-INS-04 heat index pelonggaran'),
 ('hr.moving_speed_min_ms',       '0.5',   'Ambang kecepatan dianggap bergerak'),
 ('hr.dropout_ratio_max',         '0.10',  'FR-DAT-05 rasio detik tanpa HR'),
 ('hr.jump_bpm_per_s',            '25',    'FR-DAT-05 lompatan HR tidak wajar'),
 ('hr.jump_count_max',            '5',     'FR-DAT-05 jumlah lompatan sebelum rusak'),
 ('prg.ramp_ctl_max_per_week',    '4',     'BR-PRG-03'),
 ('prg.calibration_history_weeks','4',     'BR-PRG-16 riwayat minimal agar tanpa kalibrasi'),
 ('prg.calibration_weeks',        '{"ada_riwayat":1,"tanpa_riwayat":2}', 'BR-PRG-16 lama kalibrasi'),
 ('prg.hard_max_foundation_wk3',  '1',     'BR-PRG-01 mulai minggu ke-3'),
 ('prg.hard_max_build',           '2',     'BR-PRG-01 fase bangun'),
 ('prg.recovery_week_load_ratio', '0.6',   'BR-PRG-04 (OQ-03 selesai)'),
 ('prg.phase_weeks',              '{"fondasi":4,"bangun":4}', 'BR-PRG-11 (OQ-05 selesai)'),
 ('prg.resume_after_pause',       '[{"max_days":7,"ratio":0.8},{"max_days":14,"ratio":0.6},{"max_days":null,"ratio":0.5}]', 'BR-PRG-08 (OQ-04 selesai)'),
 ('prg.free_ride_hard_rule',      '{"min_load_ratio_vs_plan":1.0,"zone3plus_min":20}', 'BR-PRG-06 ride bebas dianggap berat — angka awal'),
 ('hr.max_new_margin_bpm',        '3',     'FR-DAT-06 ambang usulan zona (§ 3.3g)'),
 ('saf.form_pct_min',             '-30',   'BR-SAF-01 (a)'),
 ('saf.rhr_baseline_days',        '30',    'BR-SAF-01 (b) baseline resting HR'),
 ('saf.consecutive_days',         '2',     'BR-SAF-01 (b)(c) hari berturut'),
 ('saf.rhr_delta_bpm',            '5',     'BR-SAF-01 (b)'),
 ('saf.sleep_min_h',              '6',     'BR-SAF-01 (c)'),
 ('saf.persist_days_orange',      '3',     'BR-SAF-02'),
 ('saf.see_doctor_after_days',    '7',     'BR-SAF-02'),
 ('saf.red_flag_terms',           '["nyeri dada","dada sakit","dada sesak","sakit dada","pingsan","mau pingsan","hampir pingsan","berdebar","jantung tidak teratur","sesak napas","chest pain","fainted","palpitations"]', 'BR-SAF-03 detektor sebelum LLM'),
 ('fue.fluid_table',              'null',  'BR-FUE-04/07 — diisi 005h'),
 ('wea.evening_notify_time',      '"19:30"','FR-WEA-04 — sementara, OQ-19'),
 ('ntf.inactive_days',            '5',     'BR-NTF-02'),
 ('ntf.inactive_repeat_days',     '3',     'BR-NTF-02 jarak minimal antar pengingat'),
 ('ntf.default_ride_time',        '"05:30"','FR-ONB-08 bila jam gowes belum diisi'),
 ('cht.card_ttl_h',               '48',    'Kedaluwarsa kartu aksi (§ 6.3)'),
 ('ai.final_retry_h',             '12',    'NFR-REL-02 percobaan terakhir insight'),
 ('sync.manual_min_interval_s',   '300',   'FR-DAT-10'),
 ('intervals.daily_soft_limit',   '90',    'NFR-API-01 batas lunak request/pengguna/hari'),
 ('cht.daily_quota',              '20',    'BR-CHT-03 (R1)'),
 ('ai.budget_usd_per_user_month', '2',     'NFR-CST-01 (R1)'),
 ('ai.model.program',             '"ISI_SAAT_SETUP"', 'Nama model 9Router; R0 model gratis'),
 ('ai.model.insight',             '"ISI_SAAT_SETUP"', 'Nama model 9Router; R0 model gratis'),
 ('ai.model.chat',                '"ISI_SAAT_SETUP"', 'Nama model 9Router; R0 model gratis'),
 ('ai.model.summary',             '"ISI_SAAT_SETUP"', 'Nama model 9Router (R1)'),
 ('ai.price_per_mtok',            '{}',    'Harga per juta token per model, untuk laporan biaya (R1)');
-- Kunci bernilai null wajib diisi sebelum fitur terkait dipakai; kode menolak jalan (error jelas) bila null.
```

### 005a_owner_fk.sql

```sql
-- 005a_owner_fk.sql — foreign key antar tabel milik pengguna harus menunjuk baris pengguna yang sama.
-- Pemeriksaan FK melewati RLS, jadi FK satu kolom menerima id milik pengguna lain. (006 dipakai skema R1.)
alter table program_week add unique (id, user_id);
alter table session add unique (id, user_id);
alter table activity add unique (id, user_id);
alter table chat_message add unique (id, user_id);

alter table session drop constraint session_program_week_id_fkey,
  add constraint session_program_week_id_fkey foreign key (program_week_id, user_id) references program_week(id, user_id) on delete cascade;
alter table session drop constraint session_replaces_session_id_fkey,
  add constraint session_replaces_session_id_fkey foreign key (replaces_session_id, user_id) references session(id, user_id) on delete set null (replaces_session_id);
alter table session_assessment drop constraint session_assessment_session_id_fkey,
  add constraint session_assessment_session_id_fkey foreign key (session_id, user_id) references session(id, user_id) on delete cascade;
alter table session_assessment drop constraint session_assessment_activity_id_fkey,
  add constraint session_assessment_activity_id_fkey foreign key (activity_id, user_id) references activity(id, user_id) on delete cascade;
alter table insight drop constraint insight_activity_id_fkey,
  add constraint insight_activity_id_fkey foreign key (activity_id, user_id) references activity(id, user_id) on delete cascade;
alter table chat_message drop constraint chat_message_context_activity_id_fkey,
  add constraint chat_message_context_activity_id_fkey foreign key (context_activity_id, user_id) references activity(id, user_id) on delete set null (context_activity_id);
alter table action_card drop constraint action_card_chat_message_id_fkey,
  add constraint action_card_chat_message_id_fkey foreign key (chat_message_id, user_id) references chat_message(id, user_id) on delete set null (chat_message_id);

-- fuel_item boleh terkurasi (tanpa pemilik), jadi dijaga lewat policy: hanya item yang terlihat pengguna itu.
drop policy own_rows on fuel_stock;
create policy own_rows on fuel_stock using (user_id = app_uid())
  with check (user_id = app_uid() and exists (select 1 from fuel_item f where f.id = fuel_item_id));
```

### 005b_intervals.sql

```sql
-- 005b_intervals.sql — kebutuhan Sprint 1: zona HR dari intervals.icu (FR-DAT-04) & penanda impor riwayat (FR-DAT-03).
alter table connection
  add column hr_zones int[] not null default '{}',   -- batas atas tiap zona (sport settings Ride), bpm
  add column max_hr int,
  add column history_imported_at timestamptz;
insert into config_value (key, value, description) values
 ('hr.max_sample_gap_s', '10', 'FR-DAT-05 jeda antar titik rekaman di atas ini dianggap perekaman berhenti (angka awal)');
```

### 005c_wilayah_data.sql

Hanya data: 83.763 baris `wilayah` + teks lisensi MIT sumbernya (§ 4.2). Zona waktu dari provinsi (BR-NTF-03).

### 005d_program_config.sql

```sql
-- 005d_program_config.sql — angka awal (T3) mesin aturan program yang belum ada di 005 (arsitektur § 3.3c).
insert into config_value (key, value, description) values
 ('prg.load_per_hour', '{"1":30,"2":50,"3":70,"4":90}', 'BR-PRG-03 perkiraan beban per jam tiap zona, hanya untuk perencanaan'),
 ('prg.long_ride',     '{"start_min":90,"growth_ratio":1.1}', 'PRD § 8.3 ride panjang naik bertahap: maks start_min, atau ride terpanjang 4 minggu terakhir x growth_ratio');
```

### 005e_onboarding_program.sql … 005r_red_flag_terms.sql

- `005e`: onboarding menjadi 9 langkah; akun yang sudah selesai digeser dari `onboarding_step` 9 ke 10. FORCE RLS `athlete` dilonggarkan hanya di dalam transaksi migrasi.
- `005f`: `hr.estimate`, rumus zona HR sementara dari usia (BR-PRG-16, T3).
- `005g`: `ai.model.program|insight|chat` = combo `pacey`; `ai.model.summary` tetap kosong sampai R1.
- `005h`: `fuel_item.source_ref`, `fuel_stock.added_at`, 19 item terkurasi, nilai `fue.fluid_table`.
- `005i`: `fuel_item.kind` menjadi `makanan`/`minuman`/`gel_bar`; produk lama dibagi, item pengguna yang sudah ada menjadi `gel_bar`; EJ Sport ditambahkan (20 item).
- `005j`: `fuel_visibility` (RLS), tag `aman:halal`/`aman:kafein` untuk produk yang terbukti, nama lain bahan tunggal, pantangan "babi" menjadi "halal".
- `005k`: `activity.session_id` + `elapsed_time_s`, `session_assessment.activity_id` dihapus (satu penilaian per sesi dari banyak ride), `ins.overload_ratio`, `ins.notify_max_age_days`; ride di tanggal yang punya sesi ditandai belum diproses supaya dinilai rekonsiliasi.
- `005l`: `session.ride_time` + `session.cause`, `wellness.illness`, indeks unik satu peringatan kelelahan per hari, `saf.rhr_baseline_min_days`, `saf.lighten_ratio`, `saf.symptom_free_days`, `wea.thresholds`, `wea.shorten_ratio`.
- `005m`: `saf.easing_max_days` (BR-SAF-05).
- `005n`: `session.cause` menerima `cuaca` (sesi yang diubah karena cuaca tidak dipersingkat lagi).
- `005o`: `chat_message.kind` + `health`, `saf.red_flag_terms` (daftar disetujui pemilik 2026-12-23), ambang keluhan nyeri.
- `005p`: `chat_message.kind` menerima `penolakan` (jawaban mesin aturan yang tidak dinilai).
- `005q`: `saf.red_flag_terms` setelah audit, tambahan disetujui pemilik 2026-12-24.
- `005r`: daftar yang sama setelah audit ulang; keluhan jantung yang samar ditanyakan dulu.

### 006_r1.sql

```sql
-- 006_r1.sql — undangan, persetujuan privasi, admin, penghapusan akun (R1-A). Tabel gamifikasi, event, dan upload dibuat di sprint yang memakainya.
alter table athlete drop constraint athlete_status_check,
  add constraint athlete_status_check check (status in ('aktif','nonaktif','dihapus'));   -- nonaktif = oleh admin (BR-ADM-05)

create table invite (
  code       text primary key default encode(gen_random_bytes(16), 'hex'),
  created_by text not null references "user"(id) on delete cascade,
  used_by    text unique references "user"(id) on delete set null,
  created_at timestamptz not null default now(),
  used_at    timestamptz                                                                  -- terisi = habis, juga setelah akunnya dihapus (EC-ADM-01)
);
revoke all on invite from app_rls, app_system;                                            -- hanya pool app_owner

create table privacy_consent (
  id             bigint generated always as identity primary key,
  user_id        text not null references "user"(id) on delete cascade,
  policy_version text not null,
  consented_at   timestamptz not null default now(),                                      -- FR-ONB-14
  unique (user_id, policy_version)
);

create table account_deletion (
  user_id      text primary key,                                                          -- tanpa FK: baris tetap ada setelah pengguna dihapus
  requested_at timestamptz not null default now(),
  completed_at timestamptz                                                                -- BR-ADM-03: paling lama 30 hari
);

do $$
declare t text;
begin
  foreach t in array array['privacy_consent','account_deletion'] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format('create policy own_rows on %I using (user_id = app_uid()) with check (user_id = app_uid())', t);
  end loop;
end $$;

grant delete on "user" to app_system;                                                     -- retention.daily menghapus akun (cascade)

-- BR-ADM-02: admin hanya melihat email, tanggal, dan status. app_owner bukan anggota app_system, jadi fungsinya milik app_owner
-- dan policy ini membuka baris athlete (baca saja) untuk role itu, yang di aplikasi hanya dipakai better-auth, undangan, dan status akun.
create policy owner_read on athlete for select to app_owner using (true);
create function admin_list_users()
returns table (user_id text, email text, created_at timestamptz, status text, role text)
language sql stable security definer set search_path = public, pg_temp as $$
  select u.id, u.email, a.created_at, a.status, a.role
  from "user" u join athlete a on a.user_id = u.id
  where exists (select 1 from athlete me where me.user_id = app_uid() and me.role = 'admin' and me.status = 'aktif')
  order by a.created_at desc
$$;
revoke all on function admin_list_users() from public;
grant execute on function admin_list_users() to app_rls;
```

### 007_r1b.sql

Tabel `upload` (RLS + force + `own_rows`), `fue.trained_unlock` (T3, dasarnya di `description`), tag `fruktosa` pada item bawaan, dan istilah gejala darurat bahasa Inggris di `saf.red_flag_terms`. SQL lengkapnya di `db/migrations/007_r1b.sql`.

### 008_r1c.sql

Tabel `xp_ledger`, `avatar_state`, `mission`, `badge` (RLS + force + `own_rows`) dan angka `gam.xp`, `gam.tier_xp`, `gam.badge`, `gam.mission`, `gam.away_days` (T3). Tier tidak turun dijaga di `raiseTier` (`where tier < baru`), tanpa trigger. SQL lengkapnya di `db/migrations/008_r1c.sql`.

### 009_r1d.sql

Tabel `event` (RLS + force + `own_rows`; satu event utama aktif per pengguna lewat indeks unik `event_one_main`), angka `evt.*` dan `gam.badge.event_ratio` (T3, disetujui pemilik 2026-12-25; dasar tiap angka di `description`). `goal.main_event_id` dihapus: event utama ditentukan `event.is_main`. SQL lengkapnya di `db/migrations/009_r1d.sql`.

### 012_pause_shift.sql

Kolom `activity.source_moving_time_s` dan angka `hr.shift_min_ratio`, `hr.shift_diff_max_ratio`, `hr.shift_time_error_max` (T3). Migrasi tidak mengisi atau menghitung ulang ride lama; itu langkah terpisah setelah rilis (UX-23).

### 010_rewrite_broken_hr.sql

Tanpa perubahan skema: ulasan AI ride `rusak` ditandai `pending` sekali supaya ditulis ulang dengan zona dari bagian yang terekam (BR-INS-06, keputusan pemilik 2026-12-29). MTB/gravel dengan sensor pergelangan tidak ikut. Antreannya diisi `activity.process` dan rekonsiliasi malam.

## 8. Kontrak API

Semua endpoint di `app/api/*` (route handler Next.js; file rute hanya re-export dari `src/_app/api-routes`, yang memanggil `server/`), JSON, autentikasi sesi better-auth (cookie `HttpOnly`, `Secure`, `SameSite=Lax`). Setiap handler: validasi input dengan zod → buka transaksi `withUser(userId)` (set `app.user_id`) → kerjakan → respons. Route handler dipilih (bukan hanya server action) karena webhook, service worker, dan streaming chat butuh endpoint HTTP biasa; satu pola untuk semuanya.

Format error seragam: `{ "error": { "code": "RULE_VIOLATION", "message": "Dua sesi berat berurutan", "rules": ["BR-PRG-02"] } }` dengan status 400 (validasi), 401, 403, 404, 409 (konflik status), 422 (melanggar aturan), 429 (kuota), 503 (layanan eksternal).

### 8.1 Integrasi & webhook

| Endpoint | Fungsi | FR |
|---|---|---|
| `GET /api/oauth/intervals/start` | Redirect ke halaman izin intervals.icu dengan `state` acak (disimpan di cookie) | FR-ONB-03 |
| `GET /api/oauth/intervals/callback?code&state` | Cek `state`, tukar `code` → token, simpan terenkripsi, enqueue impor riwayat | FR-ONB-03, FR-DAT-03 |
| `POST /api/connection/api-key` (R0) | `{ "athleteId": "i12345", "apiKey": "…" }` → uji 1 request → simpan terenkripsi | FR-ONB-03, BR-DAT-01 |
| `scripts/connect-intervals.ts` (R0) | Jalur sementara sampai layar koneksi ada (S2-02): meminta API key di terminal tanpa menampilkannya, lalu sama dengan endpoint di atas | FR-ONB-03 |
| `POST /api/connection/check` | Uji koneksi → `{ "status": "terhubung", "lastActivityAt": "2026-12-20T06:12:00+07:00", "deviceName": "…" }` | FR-ONB-03 |
| `POST /api/connection/disconnect` (R1) | Hapus token di PACEY dulu, lalu cabut izin di intervals.icu (`DELETE /api/v1/disconnect-app`). Jawaban `{ "revoked": false }` = izin belum tercabut dan pengguna diminta mencabutnya sendiri. Data dan ID atlet tetap | FR-DAT-08, BR-ADM-03 |
| `POST /api/webhooks/intervals` | Verifikasi (V-02) → enqueue `activity.route` dengan `athleteId` mentah → **balas 200 segera**. Web tidak memakai role sistem; pemetaan ke pengguna dilakukan worker | FR-DAT-01 |
| `POST /api/sync` | Sinkronkan sekarang: enqueue `poll.activities` untuk pengguna ini (2 hari terakhir) + `wellness.fetch` + `safety.reevaluate` untuk pengguna ini → 202 `{ "queued": true }`; 429 `{ "error": { "code": "SYNC_COOLDOWN", "retryAfterS": 212 } }` bila < 5 menit sejak sync terakhir; 429 `SYNC_DAILY_LIMIT` bila batas lunak request tercapai | FR-DAT-10, BR-DAT-01 |
| `POST /api/uploads` (R1) | multipart FIT/GPX maks 25 MB → hitung SHA-256; sudah ada di `upload` → 200 `{ "duplicate": true }`; selain itu diteruskan ke intervals.icu → alur S1 → `{ "duplicate": false }`. Jenis dibaca dari isi file, nama aslinya tidak dikirim. 413 bila lebih besar; 403 `UPLOAD_NOT_ALLOWED` bila izinnya tidak ada | FR-DAT-07 |

Contoh payload internal job:
```json
{ "job": "activity.route", "athleteId": "i12345", "intervalsId": "i98765432", "via": "webhook" }
{ "job": "activity.process", "userId": "u_8f2c", "intervalsId": "i98765432", "via": "webhook" }
```

### 8.2 Hari ini, program, sesi

`GET /api/today` — FR-DSB-01, FR-DSB-02, FR-DSB-03, FR-DSB-04. Bila wellness hari ini diambil > 30 menit lalu, handler meng-enqueue `wellness.fetch` (OQ-07) dan mengembalikan data yang ada.
```json
{
  "date": "2026-12-22",
  "body": { "sleepH": 6.8, "restingHr": 56, "form": { "pct": -12, "label": "sedikit_lelah" }, "feeling": "biasa", "illness": null },
  "trend": [ { "date": "2026-12-22", "ctl": 20.4, "formPct": -12 } ],
  "locked": null,
  "hrEstimated": false,
  "week": {
    "phase": "fondasi", "recovery": false, "explanation": "…",
    "sessions": [ { "id": "812", "date": "2026-12-22", "kind": "endurance", "durationMin": 60, "blocks": [], "zoneTarget": 2, "hrRange": { "min": 141, "max": 156 }, "status": "terjadwal", "rideTime": null, "explanation": "…" } ],
    "load": { "done": 140, "planned": 210 }
  },
  "weather": { "available": true, "rideTime": "05:30", "tempC": 27, "heatIndexC": 30, "windKmh": 6, "desc": "Hujan Ringan", "aqi": 92, "level": "hati_hati", "tip": "…" },
  "weatherCard": { "id": "95", "title": "Petir di jam gowes besok", "reason": "…", "from": { "kind": "tempo", "durationMin": 60, "date": "2026-12-23", "rideTime": "05:30" }, "to": { "type": "jam", "rideTime": "07:00" } },
  "zoneCard": { "id": "96", "date": "2026-12-21", "from": { "maxHr": 183, "zone2Max": 140 }, "to": { "maxHr": 188, "zone2Max": 144 } },
  "alert": { "id": "31", "level": "kuning", "signals": ["hr_istirahat"], "overridden": false, "canOverride": true, "seeDoctor": false, "overrides": 0, "change": { "from": { "kind": "tempo", "durationMin": 60 }, "to": { "kind": "endurance", "durationMin": 60 } } },
  "uncheckedSignals": [],
  "pause": null,
  "rides": [ { "intervalsId": "i123", "date": "2026-12-21", "minutes": 58, "km": 21.3, "load": 42 } ],
  "connection": "terhubung",
  "lastSyncAt": "2026-12-21T22:10:00.000Z"
}
```
`trend` = 42 hari yang punya CTL. `week` null = terkunci atau belum disusun. `hrEstimated` = rentang HR dari usia (BR-PRG-16). `weather` gagal → `{ "available": false, "rideTime": "05:30", "missing": "prakiraan" | "kelurahan" }`. `weatherCard.to.type`: `jam`, `hari`, `singkat`, `istirahat`. `alert`, `weatherCard`, `zoneCard`, dan `pause` (`{ "reason": "sakit", "since": "2026-12-23" }`) null bila tidak ada; `session.rideTime` terisi hanya bila jamnya dipindah; `week.sessions` juga memuat sesi `terlewat`.

Label tampilan dari enum (FR-DSB-01, BR-SAF-02): `kuning` = "Perhatian", `oranye` = "Istirahat", `merah` = "Bendera merah"; `form.label` dari Kesegaran % yang sudah dibulatkan: > 5 "Segar", −10…5 "Seimbang", −30…−10 "Sedikit lelah", < −30 "Lelah" (batas bawah inklusif; teks final mengikuti PRD § 12 bila berbeda).

`GET /api/reports/weekly/:weekStart` → `{ "weekStart": "2026-12-14", "content": {…}, "source": "ai", "days": [{ "id", "date", "kind", "status" }] }` dari `weekly_report`; `days` = sesi minggu itu dengan status terkini; `content.overrides` = jumlah peringatan yang diabaikan minggu itu (EC-SAF-01) — UF-05, BR-NTF-01

`GET /api/sessions/:id` — kartu Sebelum ride, FR-PRG-05, FR-FUE-01, FR-FUE-02
```json
{
  "session": { "id": "812", "date": "2026-12-23", "kind": "endurance", "durationMin": 90, "...": "bentuk sesi di GET /api/today" },
  "hrEstimated": false, "canChange": true,
  "fueling": {
    "plan": {
      "carbs": { "gPerHour": 30, "isMaximum": false, "totalG": 45, "plannedG": 42, "usesDefaults": true, "drink": null,
        "stops": [{ "minute": 30, "km": 10, "itemId": "1", "name": "Pisang ambon", "portionDesc": "1 buah sedang", "portions": 2 }],
        "carry": [{ "itemId": "1", "name": "Pisang ambon", "portionDesc": "1 buah sedang", "portions": 2, "alternatives": [{ "id": "3", "name": "Madu" }] }] },
      "medical": false, "drink": { "sipEveryMin": [15, 20], "mlPerHour": [400, 800], "hot": false }
    },
    "preRide": { "kind": "camilan", "ideas": ["Pisang ambon"] }
  },
  "moveOptions": [{ "date": "2026-12-24", "swapKind": "tempo" }],
  "card": null
}
```
`fueling` null = hari istirahat; `carbs.drink` = minuman berkarbo `{ itemId, name, portionDesc, portions, minutesPerPortion, sipsPerPortion }`, null bila tidak ada; `carbs` null = hanya minum (<60 menit) atau kondisi medis; `km` null bila kecepatan belum diketahui. Sesi orang lain atau tidak ada → 404 `NOT_FOUND`. Jawabannya juga memuat `weather` (null = hari istirahat) dan `weatherCard`, bentuknya sama dengan `GET /api/today`.

`POST /api/sessions/:id/move` `{ "date": "2026-12-24" }` → 200 `{ "session": { "id", "date" } }` atau 422 `{ "error": { "code": "RULE_VIOLATION", "rules": ["BR-PRG-02"], "message": "…dua sesi berat berurutan…" } }` — FR-PRG-06, BR-PRG-07, AC-PRG-05. Hari tujuan yang sudah berisi sesi **bertukar** hari dengannya. Yang dicek: minggu yang sama, belum lewat, belum ada ride di hari itu, jeda antar sesi berat termasuk hari di minggu tetangga (BR-PRG-02), dan hari ini tidak menerima sesi lain selama ada peringatan yang tidak diabaikan (BR-SAF-01). Jadwal (BR-PRG-09) tidak dicek: hari yang dipilih pengguna dianggap bisa (BR-PRG-07). Sesi yang sudah final → 409 `SESSION_STATE`.

`POST /api/sessions/:id/replace` `{ "reason": "capek" | "waktu" | "nyeri" }` → 200 `{ "card": { "id": "91", "payload": { "from": {…}, "to": {…} } } }` — FR-PRG-07. Usulan dari AI dengan validasi `server/rules/session-change.ts`, atau dari mesin aturan bila AI gagal atau alasannya nyeri (§ 3.4); selalu lebih ringan dari sesi asal. Usulan baru membuat usulan lama sesi itu `expired`.

`POST /api/action-cards/:id/decide` `{ "decision": "accept" | "reject" }` → 200 `{ "status": "accepted", "sessionId": "830" }` (`sessionId` null untuk kartu jeda, lanjut, dan zona; lanjut memicu susun ulang) / `{ "status": "rejected" }` / 409 bila bukan `pending` / 200 `{ "status": "invalid", "rules": ["BR-PRG-14"] }` bila sesinya (atau zona di intervals.icu) sudah berubah atau tidak lagi lolos validasi; kartu zona saat intervals.icu mati → 503, kartunya tetap `pending` — FR-CHT-03, FR-WEA-03, FR-DAT-06, BR-PRG-14

`POST /api/pause` `{ "reason": "sakit" | "cedera" | "lainnya" }` (409 bila program terkunci; tap ulang tidak membuat jeda kedua), `POST /api/pause/resume` → sisa minggu disusun ulang dengan beban BR-PRG-08. Minggu yang dijeda ≥4 hari tidak dihitung sebagai minggu program — FR-PRG-09, BR-PRG-08

### 8.3 Insight, rating, check-in

`GET /api/insights/:activityId` (id baris `activity`) — FR-INS-02
```json
{
  "id": "455", "intervalsId": "i123", "date": "2026-12-22", "startTime": "06:05",
  "assessment": { "label": "sebagian", "kind": "endurance", "planMin": 60, "riddenMin": 60, "hard": false, "zoneTarget": 2, "soFar": false, "timeOnly": false },
  "text": { "assessment": "…", "good": "…", "improve": "…" },
  "reasons": [{ "label": "Waktu", "value": "60 dari 60 menit", "note": null, "state": "cukup" }, { "label": "Santai", "value": "50% dari waktumu", "note": "Targetnya minimal 70%", "state": "kurang" }],
  "details": [{ "title": "Kenapa hasilnya begini", "lead": null, "rows": ["…"], "bars": [] }],
  "marker": { "from": 22, "to": 31 }, "limitations": [], "notes": [],
  "ride": { "minutes": 60, "km": 21.3, "load": 45, "rpe": "berat", "cause": null, "canAskCause": true, "bikeId": "3", "zones": ["…"], "hr": "…" },
  "bikes": [{ "id": "3", "name": "Road", "kind": "road", "weightKg": 9.5 }],
  "dayRides": 1, "fueling": { "medical": false, "carbs": null, "recoveryIdeas": ["Nasi putih"] },
  "nextSession": { "id": "91", "date": "2026-12-26", "kind": "ride_panjang", "durationMin": 90 }, "programChange": null, "rating": null
}
```
`zones` = waktu per zona, `pct` dari waktu yang detaknya terekam, Zona 5 ke atas digabung (`to` null), `bpm` null bila batas zonanya tidak tersimpan. `marker` = bagian terpanjang di atas zona santai, hanya sesi santai dengan satu ride dan rekaman baik. `timeOnly` = detaknya tidak bisa dinilai. `programChange` = sesi berikutnya yang dibuat santai karena ride ini berat (BR-PRG-06). `assessment` null = ride bebas.

`POST /api/insights/:activityId/cause` `{ "cause": "tanjakan" }` (hanya bila rasa ride berat) dan `POST /api/insights/:activityId/bike` `{ "bikeId": "3" }` → isi insight yang baru — FR-INS-04, FR-INS-08

`GET|POST /api/bikes`, `PUT|DELETE /api/bikes/:id` `{ "name": "Road", "kind": "road", "weightKg": 9.5 }` → `{ "bikes": […] }`; maksimal 10 — FR-INS-08

`POST /api/insights/:activityId/rpe` `{ "rpe": "pas" }` → label dihitung ulang bila aturan bergantung rasa ride (BR-INS-04/05); jawabannya isi insight yang baru — FR-INS-04

`POST /api/checkin` `{ "feeling": "sakit", "illness": "pilek" | "berat" | null }` → simpan, lalu nilai ulang keselamatan hari itu sebelum menjawab — FR-DSB-05, BR-SAF-02

### 8.4 Chat & memori

Usulan geser lewat chat (`server/rules/chat-wish.ts`): hari yang disebut di pesan ini dan dua pesan pengguna sebelumnya tidak pernah dipilih sistem kecuali jelas diminta sebagai tujuan; bila AI memilih hari yang disebut tanpa jelas diminta, pengguna ditanya. Bertukar hari hanya diusulkan bila pengguna menyebut hari tujuannya dan hari asalnya bukan hari berhalangan; selain itu hanya hari kosong yang cocok dengan jadwal (`readFreeDays`, sama dengan usulan cuaca). Tanpa hari kosong: berhalangan → usul istirahat, tidak berhalangan → ditanya harinya. Pertanyaan "kenapa" dan pertanyaan yang semua katanya kosakata jadwal ("Sabtu latihan apa?") tidak diberi tool usulan (kecuali memuat permintaan, misalnya "kenapa berat, ringan aja"), dan yang terakhir juga tidak diberi `save_memory`; pertanyaan "apa", "berapa", atau "kapan" yang memuat kata lain ("tinggal 30 menit, enaknya apa?") hanya tidak diberi tool geser, dan tool yang tidak ditawarkan tidak dijalankan. Jawaban yang memuat nama field atau label prompt (`isLeak`) dibuang dan ditanya ulang sekali.

`POST /api/chat` `{ "message": "besok lembur, geser sesi", "contextActivityId": null }` → **stream Server-Sent Events** (token pertama dikirim segera agar teks mulai tampil ≤5 detik, NFR-PRF-03):
```
event: token           data: {"text":"Ini usulannya. "}
event: card            data: {"card":{"id":"93","kind":"geser","status":"pending","payload":{…}}}
event: memory          data: {"content":"Cedera lama di lutut kiri"}
event: done            data: {"messageId":"1203","health":false}
event: red_flag        data: {}                                    (menggantikan semua event lain)
event: red_flag_check  data: {}                                    (pesan ditahan; kirim ulang dengan "redFlagDenied": true bila dijawab "Tidak")
event: error           data: {"code":"LIMIT"|"UNAVAILABLE"|"QUOTA","message":"…"}
```
Kuota habis (AC-CHT-04) dikirim sebagai event `error` ber-kode `QUOTA`, bukan 429, karena gejala darurat diperiksa lebih dulu dan tetap diproses tanpa kuota. Batasnya `cht.daily_quota`, direset pukul 00.00 waktu lokal — FR-CHT-01…08

`GET /api/chat/messages?before=1203` → `{ "locked", "hasMore", "messages": [{ …, "cards", "rating" }] }`, terlama dulu — FR-CHT-01

`POST /api/ratings` `{ "targetType": "insight" | "chat_message", "targetId": "455", "value": "down", "reason": "tidak_aman", "note": null }` → menimpa penilaian lama; target insight = id ride — FR-QLT-01
`GET /api/metrics/summary` → `{ "since", "compliance", "helpful", "fitness", "unsafe" }` — FR-QLT-02

`GET /api/memories`, `PATCH /api/memories/:id` `{ "content": "…" }` (409 bila isinya gejala darurat, BR-SAF-03), `DELETE /api/memories/:id` (soft delete; tidak dipakai lagi — BR-CHT-05, AC-CHT-02) — FR-CHT-05

### 8.5 Keselamatan

`POST /api/safety/red-flag` `{ "symptoms": ["nyeri_dada"] }` (`nyeri_dada`, `pingsan`, `jantung_tidak_teratur`, `sesak`, `dikonfirmasi`) → kunci program, `safety_alert` merah — FR-SAF-03
`POST /api/safety/alerts/:id/override` → hanya kuning/oranye hari ini (422 untuk merah; 409 bila bukan hari ini, sudah gowes, terkunci, atau dijeda) — FR-SAF-07, BR-SAF-04
`POST /api/safety/doctor-clearance` `{ "confirm": true }` → buka kunci sesuai § 6.3 (skrining + bendera merah sekaligus) — BR-PRG-12, EC-SAF-02

### 8.6 Pengaturan, fueling, notifikasi

`PUT /api/onboarding/step` `{ "step": 6, "data": {…} }` → simpan progres (FR-ONB-11). Langkah: 1 bahasa, 2 koneksi (tanpa data), 3 perangkat, 4 profil, 5 skrining (hanya lewat `POST /api/screening`), 6 target, 7 jadwal, 8 program pertama (hanya lewat `POST /api/onboarding/complete`), 9 pasang di layar utama (tanpa data); `athlete.onboarding_step` = 10 berarti selesai. Melompati langkah → 409 `ONBOARDING_ORDER`. `proxy.ts` mengarahkan halaman aplikasi ke `/onboarding` sampai selesai; `POST /api/screening` `{ "version": "1", "answers": {…} }` → `{ "result": "aman" | "berisiko" }`, berisiko → kunci (BR-SAF-08); `POST /api/onboarding/complete` → tentukan titik awal (BR-PRG-16), susun program pertama (§ 3.3c langkah 4) → `{ "status": "tersusun" | "sudah_ada" | "terkunci" | "dijeda" }`; menunggu impor riwayat maksimal 12 detik; aman dipanggil ulang — FR-ONB-01…11

`GET /api/settings` → semua bagian sekaligus + status koneksi, skrining, kunci; `PUT /api/settings/{profile|schedule|device|goals|language|tone}` → simpan satu bagian — FR-ONB-12, FR-ONB-02, FR-CHT-08 (perubahan berlaku minggu depan — BR-PRG-13). `PUT …/profile` menyalin `wilayah.timezone` ke `athlete.timezone` (BR-NTF-03); `ride_time` divalidasi kelipatan 30 menit (FR-ONB-08).

Konfigurasi (`config_value`) tidak punya UI di R0–R1: diubah pemilik lewat `psql` sebagai `app_owner` melalui SSH tunnel.
`GET /api/fuel/items` → `{ "items": […], "needs": ["kacang","kiwi"], "freeText": ["kiwi"], "medical": false }` (semua item, dengan `allowed`, `hiddenByUser`, `contains`, `toCheck`, `isAnimal`; pencarian disaring di layar), `PUT /api/fuel/visibility` `{ "itemId": "3", "hidden": false, "checkedFor": ["halal"] }` (pantangan di luar profil diabaikan), `POST /api/fuel/items` `{ "name": "Gel X", "kind": "gel_bar", "carbGPerPortion": 22, "portionDesc": "1 sachet", "checkedFor": ["kacang"] }` → 201 dan langsung masuk stok, `PUT /api/fuel/stock` `{ "itemIds": ["3", "9"] }` (daftar utuh), `POST /api/fuel/stock/swap` `{ "fromId": "3", "toId": "9" }` (ganti item) — FR-FUE-04, FR-FUE-05
`DELETE /api/fuel/level` → kembali ke level Standar; naik ke Terlatih hanya lewat kartu usulan — FR-FUE-06, BR-FUE-02
`GET /api/push/subscribe` → `{ "publicKey": "…" }` (null = VAPID belum dipasang), `POST` `{ "endpoint": "…", "keys": { "p256dh": "…", "auth": "…" } }` → `{ "isNew": true }`; 409 bila browser itu terdaftar untuk akun lain — FR-NTF-01
`GET /api/notifications` (30 terakhir), `POST /api/notifications/read` `{ "url": "/insight/455" }` → `{ "unread": 2 }`; tanpa `url` = semuanya dibaca — FR-NTF-02
`GET /api/wilayah?q=menteng` — pencarian kelurahan untuk FR-ONB-05

### 8.7 R1

**Pendaftaran:** better-auth dikonfigurasi `disableSignUp: true` sejak R0 (tidak ada jalur daftar publik). Akun pemilik dibuat dengan `scripts/create-owner.ts` (membuat user better-auth + `athlete.role = 'admin'`).

`POST /api/admin/invites` → `{ "url": "https://…/undangan/3f9a…" }` (hanya role admin) — FR-ADM-01
`GET /api/invites/:code` → `{ "open": true }`; `POST /api/invites/:code/accept` `{ "email": "…", "password": "…" }` → pool `app_owner` dalam **satu transaksi**: kunci baris `invite` (`for update`), tolak bila terpakai atau lewat 7 hari (409 `INVITE_CLOSED`), buat user, kata sandi, dan baris `athlete`, isi `used_by`/`used_at`. Email terdaftar → 409 `EMAIL_TAKEN` dan undangan tidak terpakai. Sesudahnya halaman login otomatis → persetujuan → onboarding — FR-ADM-01, EC-ADM-01, EC-ADM-02
`POST /api/consent` `{ "version": "2026-12-25", "health": true, "ai": true }` → 409 `POLICY_CHANGED` bila versinya bukan yang berlaku — FR-ONB-14
`GET /api/admin/users` → dari `admin_list_users()` — BR-ADM-02, AC-ADM-02
`PATCH /api/admin/users/:id` `{ "status": "nonaktif" | "aktif" }` → nonaktif mencabut semua sesi; 404 untuk admin dan akun yang sedang dihapus — FR-ADM-06, BR-ADM-05
`DELETE /api/account` `{ "confirm": "HAPUS" }` → status `dihapus`, sesi dan izin intervals.icu dicabut; datanya dihapus `retention.daily` — FR-ADM-03, AC-ADM-01

**Gerbang akses:** `withSession` dan `proxy.ts` membaca `loadAccess()` di setiap permintaan. Akun tidak aktif → 401 / `/masuk`; belum setuju kebijakan yang berlaku → 403 `CONSENT_REQUIRED` / `/persetujuan` (kecuali `POST /api/consent` dan `DELETE /api/account`); bukan admin → 403 / beranda. Login akun tidak aktif ditolak setelah kata sandinya benar (`ACCOUNT_INACTIVE`), dan worker melewati jobnya. API key intervals.icu hanya diterima dari admin selama OAuth belum dipasang (403 `OAUTH_REQUIRED`, PRD C1).
`GET /api/events` → daftar; `POST /api/events` → `{ id, replan }` — FR-EVT-01, FR-EVT-03
`GET /api/events/:id` → event, kesiapan, jalan menuju event, rencana hari H (sejak H-3), hasil — FR-EVT-02, FR-EVT-04…08
`PUT /api/events/:id` (ubah), `PATCH /api/events/:id` (finish dengan aman), `DELETE /api/events/:id` (batalkan) — BR-EVT-04
`POST /api/events/gpx` (berkas) → jarak, elevasi, profil, tanjakan, water station; berkasnya tidak disimpan — FR-EVT-08
`GET /api/progress` (XP, tier, misi, lencana, bukti progres; disamakan dulu dengan riwayat) — FR-GAM-01…06
`PATCH /api/progress` `{ "gender": "pria" | "wanita" }` atau `{ "seenTier": 3 }` — FR-GAM-02, UF-14
`GET /api/progress/:month` (`2026-12`) → rapor bulanan; 404 bila bulannya belum selesai atau sebelum program pertama — FR-GAM-05

## 9. Infrastruktur

### 9.1 Lingkungan

| Lingkungan | Isi | Kapan |
|---|---|---|
| Lokal | `docker compose up db 9router` + `next dev` + `tsx worker` | Selalu |
| Produksi | VPS Hostinger Indonesia, ≥4 GB RAM, Ubuntu LTS | R0 |
| Staging | Compose project kedua di VPS yang sama, database & domain terpisah | **Wajib sebelum R1** (agar perubahan diuji tanpa memengaruhi data teman) |

### 9.2 Docker Compose (produksi)

| Service | Image | Port publik | Catatan |
|---|---|---|---|
| *(host)* nginx | paket Ubuntu | 80, 443 | Sudah ada di VPS (dipakai bersama app lain); server block `pacey.web.id` + certbot meneruskan ke `127.0.0.1:3100` |
| `web` | image app (`Dockerfile`: `npm ci` + `next build`, `next start`; tanpa `standalone` karena migrasi memakai `tsx` dari image yang sama) | `127.0.0.1:3100` | Menjalankan migrasi saat start (`scripts/migrate.ts`, kunci advisory agar sekali) |
| `worker` | image app yang sama, perintah `node --import tsx worker/index.ts` | — | pg-boss |
| `db` | postgres:16 | — | Volume persisten; hanya jaringan internal |
| `9router` | image resmi 9Router | — | **Hanya jaringan internal**; dashboard diakses lewat SSH tunnel, tidak pernah diekspos |

Perkiraan memori: PostgreSQL ±600 MB (shared_buffers 256 MB), web ±300 MB, worker ±200 MB, 9Router ±150 MB → **±1,25 GB**. VPS 3,8 GB / 1 vCPU dipakai bersama app lain (±1 GB terpakai) → ditambah swap 2 GB sebagai pengaman OOM; build image dilakukan di GitHub Actions, bukan di VPS.

### 9.3 Backup

- **Belum dipasang; R0 berjalan tanpa backup** (keputusan pemilik 2026-12-24). Rancangan di bawah wajib sebelum R1.
- (NFR-REL-04) `pg_dump -Fc` harian 01.00 WIB (waktu server), dienkripsi (`age`), disimpan 7 hari di VPS **dan** disalin ke penyimpanan di luar VPS (penyedia ditentukan saat setup; wajib sebelum data R0 dianggap penting).
- Ditambah fitur snapshot/backup VPS Hostinger.
- Uji pemulihan: sekali sebelum R0 mulai dan sekali sebelum R1.

### 9.4 CI/CD & observabilitas

- **CI (GitHub Actions)** pada setiap push: `tsc --noEmit`, `eslint .`, `steiger ./src`, `vitest run`, `next build` (§ 3.5). Di `main`: build image dari commit yang lolos CI (hanya bila masih ujung `main`) → push GHCR → SSH ke VPS (host key di-pin) → `docker compose pull && docker compose up -d`.
- **Log**: pino JSON; level `info` untuk job selesai, `error` untuk job gagal permanen, dan panggilan eksternal gagal; `warn` untuk draf AI yang ditolak validator (diulang atau diganti cadangan).
- **Health**: `GET /api/health` (DB tersambung, worker heartbeat < 10 menit) dipantau layanan uptime eksternal gratis; gangguan → email ke pemilik.
- **Metrik produk**: dihitung dari tabel (`session_assessment`, `rating`, `wellness`, `safety_alert`, `ai_call`) lewat `/api/metrics/summary` — tidak perlu sistem analitik terpisah.

## 10. Keamanan

### 10.1 Pemetaan NFR → implementasi

| Kebutuhan | Implementasi |
|---|---|
| NFR-SEC-01 HTTPS & token terenkripsi | nginx + certbot + HSTS; `token_enc` AES-256-GCM dengan kunci `APP_ENCRYPTION_KEY` (env, 32 byte), IV acak per nilai |
| NFR-SEC-02, BR-ADM-02 isolasi | RLS `force` di semua tabel pengguna; role `app_rls` tanpa `BYPASSRLS`; `app_system` hanya di worker untuk job lintas pengguna; `admin_list_users()` tanpa kolom kesehatan; `invite` tidak terbaca oleh `app_rls` |
| NFR-PRV-01 pengungkapan | Kebijakan privasi (R1) menyebut: lokasi data (Indonesia), penyedia LLM & negaranya, intervals.icu, BMKG/Open-Meteo, retensi |
| NFR-PRV-02 minimalisasi ke LLM | Pembangun konteks per tugas (§ 3.4); daftar kolom yang dilarang dikirim diuji |
| NFR-AIS-01 keamanan AI | Validator + mesin aturan + cek angka gizi + detektor bendera merah sebelum LLM |
| BR-ADM-03/04 penghapusan & retensi | Job `retention.daily`; hapus akun → `delete from "user"` (cascade) malam berikutnya, batas 30 hari, backup kedaluwarsa dalam 7 hari |
| Auth | better-auth: hash kata sandi bawaan, rate limit login, sesi di DB dapat dicabut |
| CSRF | Cookie `SameSite=Lax` + cek header `Origin` pada semua metode non-GET |
| Rahasia | `.env` di VPS (chmod 600), tidak di repo; VAPID, kunci enkripsi, kredensial DB, API key penyedia (di 9Router) |
| Server | SSH key saja, root login mati, `ufw` hanya 22/80/443, update keamanan otomatis. **Selama VPS dipakai bersama aplikasi lain, login SSH dengan kata sandi masih menyala** (keputusan pemilik 2026-12-24); dimatikan saat PACEY punya VPS sendiri |

### 10.2 Model ancaman

| Ancaman | Mitigasi |
|---|---|
| Webhook palsu memicu pemrosesan aktivitas | Verifikasi webhook (V-02); data selalu diambil ulang dari API intervals.icu memakai token pengguna, bukan dari isi webhook |
| Pengguna A membaca data pengguna B (bug query) | RLS di database menolak walau query salah |
| Prompt injection lewat nama/catatan aktivitas atau pesan chat | Data eksternal dibungkus sebagai data; tool hanya mengusulkan; setiap perubahan divalidasi mesin aturan dan dikonfirmasi pengguna |
| LLM mengarang angka gizi / saran tidak aman | BR-FUE-03 cek angka; mesin aturan; 👎 "tidak aman" dipantau (G3) |
| Kebocoran token intervals.icu dari dump DB | Token terenkripsi; kunci tidak di DB; backup terenkripsi |
| Dashboard 9Router terbuka ke internet (API key penyedia bocor) | Tidak dipublikasikan; hanya jaringan internal + SSH tunnel |
| Penyalahgunaan link undangan (R1) | Kode acak 128-bit, sekali pakai |
| Model gratis menyimpan/melatih dengan data kesehatan | Diterima hanya untuk R0 (data pemilik); gerbang R1 wajib model berbayar tanpa pelatihan |

## 11. Skalabilitas

| Ukuran | Saat ini (perkiraan desain) | Batas / pemicu upgrade | Tindakan |
|---|---|---|---|
| Pengguna | R0: 1; R1: puluhan | RAM VPS > 80% selama 1 jam, atau p95 `GET /api/today` > 3 detik (NFR-PRF-02) | Naikkan paket VPS; pindahkan PostgreSQL ke server terpisah |
| intervals.icu | ±16 request/pengguna/hari (OAuth) | Mendekati 500 pengguna OAuth (C2, BR-ADM-01) | Hubungi intervals.icu sebelum melewati batas |
| Request global | 8/detik token bucket | 429 berulang | Sebar job polling & rekonsiliasi lebih merata |
| Biaya AI (R1) | Anggaran $2/pengguna/bulan | Rata-rata `ai_call` > anggaran 2 bulan berturut | Ganti model tugas termahal, turunkan kuota, ringkas konteks |
| Antrean | pg-boss di PostgreSQL | Job menunggu > 5 menit secara rutin (melanggar NFR-PRF-01) | Tambah concurrency worker / instance worker kedua |
| Data | Ringkasan per aktivitas (tanpa stream) — perkiraan < 5 KB/ride | DB > 10 GB | Arsip/partisi tabel `activity` & `chat_message` |
| R2 (produk publik) | — | Keputusan R2 | Revisi arsitektur: pendaftaran, pembayaran, staging penuh, monitoring berbayar |

## 12. Hal yang belum ditetapkan (dibawa dari PRD)

| OQ PRD | Dampak ke arsitektur | Penanganan sementara |
|---|---|---|
| OQ-09 | `questionnaire_version` & teks skrining | R0 boleh memakai draf pemilik; teks final + dokter sebelum R1 |
| Penyimpanan backup di luar VPS | § 9.3 | Ditentukan saat setup server |

## 13. Lampiran keterlacakan

| Bagian dokumen ini | Bagian PRD |
|---|---|
| § 0 Keputusan | § 21 OQ-01, OQ-07, OQ-10, OQ-11, OQ-12 |
| § 1.1–1.2 Prinsip & pola | § 6.1 (prinsip BR-PRG-14), BR-FUE-03, NFR-AIS-01, NFR-MNT-02, NFR-SEC-02 |
| § 1.3 Tumpukan | C6, NFR-CMP-01, OQ-10, OQ-11 |
| § 1.4 Non-tujuan | § 4.2 Di luar lingkup |
| § 2.1 Diagram sistem | § 6.1 |
| § 2.2 Alur ride | S1, FR-INS-01…07, FR-DAT-09, EC-DAT-02/04, NFR-REL-02 |
| § 2.3 Program mingguan | S3, FR-PRG-01, § 8.2, AC-PRG-03 |
| § 2.4 Chat | S4, FR-CHT-03, BR-CHT-02, BR-SAF-03, EC-CHT-02 |
| § 3.2 Modul | § 7 seluruh FR |
| § 3.3 Mesin aturan | § 8.2, § 9 BR-PRG/INS/SAF/FUE/WEA |
| § 3.4 Lapisan AI | FR-CHT-*, FR-INS-02, BR-CHT-*, NFR-PRV-02, NFR-CST-01, OQ-10 |
| § 3.5 Guardrail | NFR-MNT-02, NFR-AIS-01 (logika domain hanya di `server/rules`), G3 |
| § 3.6 Desain | § 12 Prinsip UI/UX, NFR-ACC-01, NFR-ACC-02, NFR-ACC-03, NFR-USA-02 |
| § 4.1 intervals.icu | C1, C2, C3, FR-DAT-*, BR-DAT-*, NFR-API-01, NFR-REL-01 |
| § 4.2 Cuaca | FR-WEA-*, C7, EC-ONB-02, NFR-REL-03 |
| § 4.3 Push | FR-NTF-*, EC-NTF-01 |
| § 5 Penjadwalan | S2, S3, BR-NTF-01…04, OQ-07, FR-WEA-04 |
| § 6–7 Skema & migrasi | § 13.2 Entitas, BR yang dikutip di komentar SQL |
| § 8 API | § 7 FR, § 14 UF, § 15 AC |
| § 9 Infrastruktur | NFR-REL-*, OQ-11, OQ-12 |
| § 10 Keamanan | NFR-SEC-*, NFR-PRV-*, BR-ADM-*, C8 |
| § 11 Skalabilitas | C2, NFR-PRF-*, NFR-CST-01, § 20 Roadmap |
| § 12 Belum ditetapkan | § 21 OQ-09 |
