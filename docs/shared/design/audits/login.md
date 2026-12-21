---
title: Audit impeccable — Login (`/masuk`)
domain: shared
type: design-audit
---

# Audit `/impeccable audit` — Login (2026-12-21)

| # | Dimensi | Skor | Temuan utama |
|---|---|---|---|
| 1 | Aksesibilitas | 4 | Label terlihat & terhubung (2/2 input), 1 `h1`, `main`, error `role="alert"` + `aria-invalid`/`aria-describedby`, fokus tinta 3 px, kontras teks ≥4,5:1 & garis ≥3:1 di kedua mode |
| 2 | Performa | 4 | Tanpa gambar; font self-host `next/font`; ikon lucide per-ikon; satu animasi `translate-y-px` saat ditekan |
| 3 | Responsif | 4 | 320/375 px & desktop tanpa gulir horizontal; teks 200% di 320 px tanpa terpotong (setelah perbaikan P1); target sentuh ≥44 px (input 44, ikon 44×44, Masuk 56, tautan 44) |
| 4 | Theming | 4 | Semua warna dari `tokens.css`, terang & gelap mengikuti `prefers-color-scheme`; ESLint melarang hex di komponen |
| 5 | Integritas implementasi | 4 | `detect.mjs` 0 temuan; sesuai kontrak arah & brief |
| **Total** | | **20/20** | Excellent |

**Integritas implementasi: lulus.**

Temuan & tindak lanjut:
- **[P1, sudah diperbaiki]** Wordmark `PACEY` (`text-7xl`) terpotong pada lebar 320 px dengan teks 200% (WCAG 1.4.4/1.4.10) → ukuran `min(4.5rem, 24vw)` + `min-w-0`; diukur ulang: `h1` berakhir di 280 px dari 320, tanpa overflow.
- **[P3, diterima]** State memuat "Masuk…" tidak dapat ditangkap layar karena klien better-auth; warnanya identik dengan state normal (tanpa peredupan).

Tanpa temuan kritis.
