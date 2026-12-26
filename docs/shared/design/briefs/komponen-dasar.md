---
title: Brief — Komponen dasar & kerangka aplikasi
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22
---

# Brief: Komponen dasar (`shared/ui`) & kerangka (`widgets/app-shell`) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S1-10 (NFR-ACC-01/02/03, NFR-USA-02, FR-DSB-03). Mode: **Operate**. Visual: DESIGN.md "Grafit" (diperbarui 2026-12-24, keputusan pemilik).

## 1. Tujuan
- Satu set komponen yang dipakai semua layar S2–S7, supaya aksesibilitas (kontras, 44 px, teks + ikon) benar sekali di satu tempat.
- Diperiksa lewat halaman contoh `/komponen`, **hanya di mode pengembangan** (di produksi 404).

## 2. Komponen
| Komponen | Isi & perilaku |
|---|---|
| `Button` | `utama` (satu per layar, 56 px), `biasa` (timbul, 48 px), `teks` (garis bawah, 44 px). Saat proses: nonaktif + label berganti, tanpa spinner |
| `Panel` ("kartu") | Kartu timbul; judul opsional. Berjarak satu sama lain, tidak bersarang |
| `DataField` | Label kecil + nilai tebal + satuan, berkelompok dalam satu cekungan; slot `InfoTip`; nilai kosong = kalimat jujur ("Data tidur belum masuk"), bukan "0" atau "-" |
| `Badge` | Ikon + teks, wajib keduanya. Untuk label kepatuhan, zona, level |
| `InfoTip` "?" | Tombol 44 px di samping istilah awam; membuka penjelasan **di tempat** (bukan tooltip hover, bukan modal): istilah teknis + 1–2 kalimat. Esc / tekan lagi menutup |
| `StatusBanner` | Ikon + judul + penjelasan + aksi opsional. Nada: `info`, `perhatian`, `terkunci`, `istirahat`, `bahaya` (bendera merah), `galat` |
| `TextField` | Label selalu terlihat, bantuan, galat terhubung `aria-describedby`; dipakai ulang oleh form login |

## 3. Kerangka (`AppShell`)
- HP: pil navigasi kaca mengambang di bawah, 4 tujuan ikon + teks, tinggi ≥56 px + safe-area iPhone; tujuan aktif = warna aksi + `aria-current`.
- Desktop (≥1024 px): navigasi yang sama menjadi kolom kiri; konten kolom baca, maks 40rem; Hari ini, Insight, dan Sesi dua kolom, maks 70rem.
- Tujuan: **Hari ini · Coach · Notifikasi · Pengaturan**. Layar lain (sesi, insight, laporan, stok) dibuka dari Hari ini.
- Tautan "Lewati ke konten" untuk keyboard.

## 4. State & batas
- Teks panjang membungkus, tidak terpotong, di 320 px dan teks 200%. Terang & gelap setara. Gerak mengikuti DESIGN.md (Layout).
- Tidak termasuk: grafik, dialog modal, toast, isi halaman nyata, tombol Sync (S3-04).

## 5. Keputusan
- Level keselamatan, label kepatuhan, dan zona: aturan **tinta saja** (2026-12-22) diganti pemilik pada 2026-12-24 oleh "Makin Gawat Makin Penuh" di DESIGN.md. Ikon dan teks tetap wajib; `danger` tetap hanya untuk galat.
