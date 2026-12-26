---
title: Pedoman FSD — AI Cycling Coach
domain: shared
type: guideline
---

# Pedoman Feature-Sliced Design (FSD) — AI Cycling Coach

| | |
|---|---|
| Versi | 1.0 (2026-12-21) |
| Dasar | FSD v2.1 ([feature-sliced.design](https://feature-sliced.design/docs/reference/layers)), panduan resmi [FSD + Next.js](https://feature-sliced.design/docs/guides/tech/with-nextjs), linter resmi [Steiger](https://github.com/feature-sliced/steiger) |
| Dipakai oleh | [Arsitektur](shared/guideline/architecture.md) § 3.1, § 3.5 · skill `/code-audit` & `/audit-arch` (membaca file ini) |

Path file ini sengaja `docs/fsd_guideline.md` karena skill `/code-audit` dan `/audit-arch` membacanya dari path ini.

## 1. Pembagian kode

| Folder | Isi | Aturan FSD |
|---|---|---|
| `app/` (root) | Router Next.js: `page.tsx`, `layout.tsx`, `route.ts`, `manifest.ts`. **Hanya re-export** dari `src/_pages` / `src/_app` | Di luar FSD; tidak boleh berisi logika |
| `src/` | Seluruh frontend, layer FSD | Dilint Steiger + ESLint |
| `server/` | Backend: mesin aturan (`server/rules`), AI (`server/ai`), intervals.icu, cuaca, push, DB, config, crypto | Di luar FSD; dipakai route handler (lewat `src/_app/api-routes`) dan `worker/` |
| `worker/` | Proses pg-boss | Hanya mengimpor `server/` |
| `db/migrations/` | SQL (sumber kebenaran skema) | — |
| `public/sw.js` | Service worker | — |
| `proxy.ts` (dulu `middleware.ts`), `instrumentation.ts` | Wajib di root (panduan Next.js FSD); boleh mengimpor `server/` | — |

## 2. Layer (atas → bawah)

`_app` → `_pages` → `widgets` → `features` → `entities` → `shared`

- `_app` dan `_pages` diberi awalan garis bawah agar tidak bentrok dengan folder `app/`/`pages/` Next.js (panduan resmi; kompatibel dengan Steiger).
- Layer `processes` **tidak dipakai** (deprecated di FSD v2.1).
- Layer hanya boleh mengimpor dari layer **di bawahnya**. Slice tidak boleh mengimpor slice lain di layer yang sama.
- Pengecualian satu-satunya: notasi `@x` antar-**entities** (`entities/session/@x/activity.ts`, diimpor sebagai `@/entities/session/@x/activity`), hanya untuk tipe/model yang memang saling terkait.

## 3. Public API

- Setiap slice dan setiap segment `shared/*` punya `index.ts`. Impor dari luar slice **wajib** lewat `index.ts` (`@/entities/session`, bukan `@/entities/session/ui/SessionCard`).
- **Dilarang** `export * from` (wildcard); ekspor eksplisit per nama.
- Kode khusus server yang diekspor slice ditaruh di `index.server.ts` agar tidak ikut terbundel ke client.

## 4. Peta slice awal (R0)

| Layer | Slice | Isi utama | Rute (`app/`) |
|---|---|---|---|
| `_app` | — (segment: `providers`, `styles`, `api-routes`, `layouts`, `config`) | Provider, `styles/tokens.css`, semua handler `/api/*` | `app/layout.tsx`, `app/api/**/route.ts` |
| `_pages` | `login`, `onboarding`, `today`, `session`, `insight`, `chat`, `memories`, `fueling-stock`, `settings` (layar Profil), `notifications`, `program` (minggu ini, fase, event berikutnya), `progress` (halaman Progres, rapor bulanan, laporan mingguan, dan ringkasan metrik; digabung 2026-12-25 dan 2026-12-26 karena batas 20 slice Steiger), `event` (daftar, formulir di `/event/baru`, kesiapan, rencana hari H), `privacy`, `invite`, `consent`, `admin`, `not-found` (`app/not-found.tsx`), `error` (`app/error.tsx` dan `app/(app)/error.tsx`), `component-gallery` (geser, ganti, dan kartu Sebelum ride ada di `session`; banner keselamatan ada di `today`; stok ada di `fueling-stock`: hanya dipakai satu halaman, Steiger insignificant-slice) (contoh `shared/ui`, 404 di produksi) | Komposisi halaman | `/masuk`, `/onboarding`, `/hari-ini`, `/program`, `/sesi/[id]`, `/insight/[id]`, `/coach`, `/coach/memori`, `/stok-fueling`, `/laporan/[weekStart]`, `/ringkasan`, `/pengaturan`, `/notifikasi`, `/progres`, `/rapor/[bulan]`, `/event`, `/event/[id]`, `/komponen`, `/privasi`, `/undangan/[code]`, `/persetujuan`, `/admin` |
| `widgets` | `app-shell` (navigasi, kepala tab `AppHeader`, `ProfileLink`; dipakai `_app/layouts/AppLayout` untuk route group `(app)`), `auth-frame` (Masuk & Undangan) | Blok UI mandiri | — |
| `features` | `rate-coach` (Coach & Insight), `pause-program` (Pengaturan & Hari ini), `move-session` (geser sesi; Sesi & Hari ini), `decide-card` (setujui/tolak usulan ganti sesi, cuaca, zona HR & chat; Sesi, Hari ini & Coach), `report-red-flag` (Coach & Hari ini), `doctor-clearance`, `push-subscribe`, `switch-theme` (mode terang/gelap; Pengaturan & RootLayout), `connect-intervals`, `edit-athlete` (formulir perangkat, profil, target, jadwal; dipakai onboarding & Pengaturan), `choose-language` (Masuk, Undangan, Persetujuan, onboarding & Pengaturan), `leave-account` (Keluar dan Hapus akun; Pengaturan & Persetujuan) | Aksi pengguna | — |
| `entities` | `training-day` (jawaban `GET /api/today`: sesi, minggu, kondisi tubuh; dipakai Hari ini, Sesi, onboarding, Laporan & Masuk; nama hari dan jam juga untuk Coach & Notifikasi), `assessment`, `weather` (panel cuaca; tipenya dipakai `training-day` lewat `@x`), `fuel-item` (stok dan garis waktu makan-minum; dipakai Sesi, Event, Stok), `event` (ringkasan event, hitung mundur; tipenya dipakai `training-day` lewat `@x`), `notification`, `athlete`, `progress` (avatar, tier, bukti progres; tipenya dipakai `training-day` lewat `@x`) | Tipe, tampilan dasar, pemanggil API per entitas | — |
| `shared` | segment `ui`, `api`, `lib`, `config`, `i18n` (`useT` untuk komponen client), `i18n-rsc` (kamus Inggris dan `getT` untuk komponen server) | Komponen dasar (termasuk lapisan `Sheet`, `ActionSheet`, `ConfirmDialog`, dan `Toaster` yang dipasang sekali di `RootLayout`; hasil aksi lewat `showToast` dari `shared/lib`), klien `fetch` ke `/api`, util, `routes.ts`, `external-urls.ts`, dua bahasa. Berkas yang memakai `useT` wajib diawali `"use client"` | — |

Slice baru yang tidak ada di tabel ini boleh dibuat bila mengikuti § 2–6; perbarui tabel ini di task yang sama.

## 5. Penamaan

| Hal | Aturan |
|---|---|
| Folder (layer, slice, segment) | `kebab-case`, bahasa Inggris |
| Segment | Sesuai tujuan: `ui`, `model`, `api`, `lib`, `config` (bukan `components`, `hooks`, `utils`) |
| File komponen React | `PascalCase.tsx` |
| File lain | `kebab-case.ts`; uji di sebelahnya: `nama.test.ts` |
| Segmen URL rute | Bahasa Indonesia (`/hari-ini`), didaftarkan di `shared/config/routes.ts` |

## 6. Mandat proyek (diperiksa `/code-audit` kriteria MANDATE)

1. **Teks UI berbahasa Indonesia** (R0). Teks R1 Inggris lewat kamus terjemahan, bukan teks tertanam.
2. **Rute**: tidak boleh string rute tertanam; pakai `ROUTES` dari `@/shared/config`.
3. **URL eksternal** (intervals.icu, BMKG, nomor darurat 112/119): pakai `EXTERNAL_URLS` dari `@/shared/config`.
4. **Warna & tipografi**: hanya dari token di `src/_app/styles/tokens.css` (Tailwind v4 `@theme`, dibuat dari DESIGN.md). Dilarang hex di komponen dan kelas arbitrary `text-[#…]`/`bg-[#…]`.
5. **Zona, label kepatuhan, level keselamatan** selalu teks + ikon, tidak hanya warna (NFR-ACC-02); istilah teknis lewat komponen `InfoTip` dari `@/shared/ui` (NFR-USA-02).
6. **Data server** diambil lewat fungsi di segment `api` milik entity/feature yang memanggil `@/shared/api`; komponen tidak memanggil `fetch` langsung. Tidak ada store global di R0.
7. **Logika domain** (label kepatuhan, fueling, keselamatan, pagar program) **hanya** di `server/rules`; UI tidak menghitung ulang, hanya menampilkan hasil API.
8. **`src/` tidak boleh mengimpor `server/`**, kecuali `src/_app/api-routes/**`. **`server/` tidak boleh mengimpor `src/`.** (Ditegakkan ESLint.)
9. **Log**: dilarang `console.*` di luar uji; server memakai `pino`.
10. **Uji**: setiap file logika baru (`server/rules/*`, `model/*`, `lib/*`) punya `*.test.ts` di sebelahnya (Vitest).

## 7. Penegakan otomatis

| Lapisan | Alat | Kapan |
|---|---|---|
| Struktur & arah impor FSD | Steiger (`npx steiger ./src`) dengan `fsd.configs.recommended` + `fsd/no-wildcard-exports` diaktifkan | Hook Claude Code, pre-commit, CI |
| Batas `src`↔`server`, `any`, `@ts-ignore`, `console`, hex warna, nama file, hooks React | ESLint flat config | Hook Claude Code, pre-commit, CI |
| Tipe | `tsc --noEmit` | CI |
| Kriteria yang butuh penilaian (SRP, duplikasi, desain, premature abstraction) | `/code-audit` (path yang diubah) per task, `/code-audit --full` tiap akhir sprint | DoD (sprint plan § 3.2) |
| Kualitas UI | `/impeccable audit` per layar | DoD task UI |
