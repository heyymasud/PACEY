# AI Cycling Coach — instruksi proyek

## Arsitektur kode (WAJIB)

- Frontend memakai **Feature-Sliced Design v2.1** di `src/`; backend di `server/` (di luar FSD). Aturan lengkap, peta slice, dan mandat proyek: [docs/fsd_guideline.md](docs/fsd_guideline.md). Baca sebelum membuat atau memindahkan file di `src/`, `server/`, `app/`, atau `worker/`.
- Layer (atas → bawah): `_app` → `_pages` → `widgets` → `features` → `entities` → `shared`. Impor hanya ke layer di bawahnya; tidak ada impor antar-slice di layer yang sama (kecuali `@x` antar-entities); impor dari luar slice hanya lewat `index.ts`; dilarang `export *`.
- `app/` (router Next.js) hanya berisi re-export. `src/` tidak boleh mengimpor `server/` kecuali `src/_app/api-routes/**`; `server/` tidak boleh mengimpor `src/`.
- Teks UI berbahasa Indonesia; rute dari `ROUTES`, URL eksternal dari `EXTERNAL_URLS` (`@/shared/config`); warna & tipografi hanya dari token `src/_app/styles/tokens.css`; dilarang `console.*` di luar uji.
- Desain UI: skill impeccable (`PRODUCT.md`, `DESIGN.md`, brief per layar di `docs/shared/design/briefs/`). Layar baru tidak dibangun sebelum briefnya disetujui pemilik.

## Branch

- Pengembangan di branch `dev`; `main` = produksi (push ke `main` memicu workflow `deploy`). Merge `dev` → `main` hanya saat VPS siap dan atas permintaan pemilik.

## Pelacakan sprint (WAJIB setiap sesi implementasi)

- Tracker hidup: [docs/shared/plan/sprint-checklist.md](docs/shared/plan/sprint-checklist.md). Baca sebelum mulai bekerja; perbarui status & bukti setiap kali task berubah status.
- Dokumen perencanaan (sementara didaftar di sini sampai `docs-architect init` membuat `docs/INDEX.md`; setelah itu rujuk indeksnya saja):
  - PRD: [docs/shared/requirement/prd.md](docs/shared/requirement/prd.md)
  - Arsitektur: [docs/shared/guideline/architecture.md](docs/shared/guideline/architecture.md)
  - Sprint plan: [docs/shared/plan/sprint-plan.md](docs/shared/plan/sprint-plan.md)
  - Pedoman FSD: [docs/fsd_guideline.md](docs/fsd_guideline.md)
  - Discovery (lokasi lama): [docs/DISCOVERY.md](docs/DISCOVERY.md)

### Gerbang SELESAI (semua wajib sebelum task ditandai `[x]`)

1. Semua perintah gerbang exit 0: `npm run build`, `npm run typecheck`, `npm run lint` (ESLint, `--max-warnings 0`), `npm run lint:fsd` (Steiger), `npm test` (Vitest; uji DB butuh `docker compose up -d db`).
2. Tidak ada error baru dan tidak ada warning baru dibanding sebelum task.
3. Setiap AC yang dikutip task diverifikasi **dengan dijalankan** (uji otomatis atau skenario yang benar-benar dijalankan), bukan disimpulkan dari membaca kode.
4. Bukti dicatat di kolom `evidence:` checklist: perintah yang dijalankan + ringkasan hasil.
5. BR terkait tidak dilanggar; logika `server/rules/*` punya uji Vitest.
6. Tabel baru: RLS aktif + uji isolasi; angka berlabel T3 dibaca dari `config_value`, tidak ditanam di kode.
7. Sejak S0-10 selesai: `/code-audit <path yang diubah>` → 0 CRITICAL dan 0 WARNING (WARNING tersisa hanya dengan alasan di `evidence:` yang disetujui pemilik).
8. Task UI: `/impeccable audit <layar>` tanpa temuan kritis, dicek di lebar 375 px dan desktop.

Akhir sprint: `/code-audit --full` tanpa CRITICAL sebelum sprint goal dianggap tercapai.

Gerbang gagal → perbaiki akar masalahnya atau tandai `[!]` dengan alasan; jangan pernah `[x]`.

**Dilarang melonggarkan gerbang**: `.skip`/`.only`, mematikan aturan lint atau aturan Steiger, `--no-verify`, `@ts-ignore`/`@ts-expect-error` baru, melebarkan tipe ke `any`, mengedit `steiger.config.ts`/`eslint.config.mjs`/`lefthook.yml`/hook `.claude/settings.json` untuk meloloskan task (perubahan konfigurasi guardrail hanya lewat task tersendiri yang disetujui pemilik).
