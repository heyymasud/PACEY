---
title: Brief — Komponen dasar & kerangka aplikasi
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22
---

# Brief: Komponen dasar (`shared/ui`) & kerangka (`widgets/app-shell`) — PACEY

Task: S1-10 (NFR-ACC-01/02/03, NFR-USA-02, FR-DSB-03). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tujuan
- Satu set komponen yang dipakai semua layar S2–S7, supaya aksesibilitas (kontras, 44 px, teks + ikon) benar sekali di satu tempat.
- Diperiksa lewat halaman contoh `/komponen`, **hanya di mode pengembangan** (di produksi 404).

## 2. Komponen
| Komponen | Isi & perilaku |
|---|---|
| `Button` | `utama` (oranye, satu per layar, 56 px), `biasa` (garis tinta, 48 px), `teks` (garis bawah, 44 px). Saat proses: nonaktif + label berganti, tanpa spinner |
| `Panel` ("kartu") | Bidang data bergaris 1 px, siku, tanpa bayangan; judul opsional. Panel bersebelahan berbagi garis, tidak bersarang |
| `DataField` | Label kapital kecil + nilai Barlow Condensed besar + satuan; slot `InfoTip`; nilai kosong = kalimat jujur ("Data tidur belum masuk"), bukan "0" atau "-" |
| `Badge` | Ikon + teks, wajib keduanya. Untuk label kepatuhan, zona, level |
| `InfoTip` "?" | Tombol 44 px di samping istilah awam; membuka penjelasan **di tempat** (bukan tooltip hover, bukan modal): istilah teknis + 1–2 kalimat. Esc / tekan lagi menutup |
| `StatusBanner` | Ikon + judul + penjelasan + aksi opsional. Nada: `info`, `perhatian`, `istirahat`, `bahaya` (bendera merah), `galat` |
| `TextField` | Label selalu terlihat, bantuan, galat terhubung `aria-describedby`; dipakai ulang oleh form login |

## 3. Kerangka (`AppShell`)
- HP: bilah navigasi bawah tetap, 4 tujuan ikon + teks, tinggi ≥56 px + safe-area iPhone; tujuan aktif = blok tinta terbalik + `aria-current`.
- Desktop (≥1024 px): navigasi yang sama menjadi kolom kiri; konten tetap kolom baca, maks 40rem.
- Tujuan: **Hari ini · Coach · Notifikasi · Pengaturan**. Layar lain (sesi, insight, laporan, stok) dibuka dari Hari ini.
- Tautan "Lewati ke konten" untuk keyboard.

## 4. State & batas
- Teks panjang membungkus, tidak terpotong, di 320 px dan teks 200%. Terang & gelap setara. Tanpa animasi selain tombol turun 1 px.
- Tidak termasuk: grafik, dialog modal, toast, isi halaman nyata, tombol Sync (S3-04).

## 5. Keputusan
- Level keselamatan, label kepatuhan, dan zona: **tinta saja** (pemilik, 2026-12-22). Dibedakan lewat ikon, teks, dan ketebalan garis; Bendera merah = blok tinta terbalik penuh. Tidak ada token warna baru; `danger` tetap hanya untuk galat.
