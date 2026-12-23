---
title: Audit impeccable — Onboarding & skrining (`/onboarding`)
domain: shared
type: design-audit
---

# Audit `/impeccable audit` — Onboarding & skrining (2026-12-22)

| # | Dimensi | Skor | Temuan utama |
|---|---|---|---|
| 1 | Aksesibilitas | 4 | Kontrol asli browser, semua berlabel; fokus pindah ke judul tiap langkah, ke hasil setelah skrining, dan ke field salah pertama; `radiogroup` + `aria-invalid` untuk ya/tidak |
| 2 | Performa | 4 | Tanpa gambar atau pustaka baru; satu request per langkah |
| 3 | Responsif | 4 | 8 langkah diukur di 320 px (teks 100% & 200%): tanpa gulir samping, target ≥44 px; tangkapan layar di 375 px dan desktop |
| 4 | Theming | 4 | Hanya token; terang & gelap dilihat. Hex hanya di manifest PWA, diuji sama dengan `--c-ground` |
| 5 | Integritas implementasi | 4 | `detect.mjs` 0 temuan; sesuai brief |
| **Total** | | **20/20** | Excellent |

**Integritas implementasi: lulus.** Temuan, semuanya diperbaiki:
- **[P2]** Bingkai fokus ganda di judul & field: `:focus-visible` global mengalahkan utilitas komponen → dipindah ke layer `base`.
- **[P2]** Fokus hilang setelah skrining dikirim → pindah ke hasilnya.
- **[P2]** Pemberitahuan kelurahan pengganti terbawa ke langkah berikutnya → dihapus saat pindah langkah.
- **[P2]** Hari ride panjang otomatis terisi hari pertama yang dicentang → mengikuti akhir pekan sampai pengguna memilih sendiri.
- **[P3]** Panduan pasang tanpa tanda bisa dibuka → panah; judul terpotong di tengah kata pada 320 px + teks 200% → `min(3rem, 13vw)`.

Tanpa temuan kritis.

## Audit ulang, setelah perbaikan audit Sprint 5 (2026-12-23)

Skor tetap **20/20**, `detect.mjs` 0 temuan, tanpa temuan baru. Dijalankan di browser dengan muat ulang sengaja digagalkan: langkah intervals.icu menampilkan "Sudah tersimpan" dan mengambil fokus, lalu pulih; langkah program pertama menampilkan "Belum bisa dibuka" + "Coba lagi", tidak pernah "Belum tersusun" (320 px, teks 100% & 200%). Balasan simpan intervals.icu dan penyusunan program ditiru di browser; server aslinya tidak dipanggil.
