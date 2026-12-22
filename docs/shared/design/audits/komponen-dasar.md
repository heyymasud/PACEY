---
title: Audit impeccable — Komponen dasar & navigasi (`/komponen`)
domain: shared
type: design-audit
---

# Audit `/impeccable audit` — Komponen dasar & navigasi (2026-12-22)

| # | Dimensi | Skor | Temuan utama |
|---|---|---|---|
| 1 | Aksesibilitas | 4 | 1 `h1`, `main`, `nav` + `aria-current`, tautan "Lewati ke isi", tiap input berlabel, InfoTip bisa dibuka/tutup keyboard (Esc), status selalu ikon + teks, kontras teks ≥4,5:1 di kedua mode (setelah perbaikan P1) |
| 2 | Performa | 4 | Statis, tanpa gambar; hanya InfoTip, field form, dan navigasi yang memakai JS klien |
| 3 | Responsif | 4 | 320/375/1280 px tanpa gulir horizontal; teks 200% di 320 px: lebar isi 320 dari 320; target sentuh ≥44 px (0 pelanggar) |
| 4 | Theming | 4 | Semua warna dari `tokens.css`; terang & gelap dicek; status memakai tinta saja (keputusan pemilik) |
| 5 | Integritas implementasi | 4 | `detect.mjs src` 0 temuan; sesuai brief `komponen-dasar.md` |
| **Total** | | **20/20** | Excellent |

Temuan & tindak lanjut (semua ditemukan saat dijalankan di browser, lalu diperbaiki dan dicek ulang):
- **[P1]** Tombol di dalam banner Bendera merah tidak terbaca (kontras <4,5:1) → mewarisi warna blok terbalik.
- **[P1]** Isi melebar melewati layar di 320 px dengan teks 200% → judul dibatasi, kata panjang dipatahkan, baris melipat.
- **[P2]** Garis ganda antar field data; padding tautan "Lewati ke isi" hilang saat fokus.
- **[P3, diterima]** Tujuan navigasi masih 404 sampai layarnya dibangun (S3-04 dan seterusnya); rangka ini belum dipakai layar produksi mana pun, dan `/komponen` 404 di build produksi.

Belum dicek: perangkat fisik dan pembaca layar sungguhan.

Tanpa temuan kritis tersisa.
