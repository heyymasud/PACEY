---
title: Brief — Putus koneksi dan hapus akun (Pengaturan)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Putus koneksi dan hapus akun (`/pengaturan`) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: R1-05, R1-08 (FR-DAT-08, FR-ADM-03, BR-ADM-03, AC-ADM-01, UF-13). Mode: **Operate**. Melanjutkan [brief Pengaturan](pengaturan.md).

## 1. Putus koneksi
- Di baris "Koneksi intervals.icu" saat terhubung: tombol teks **Putuskan koneksi** di bawah "Cek koneksi".
- Konfirmasi di tempat: "Ride baru tidak masuk lagi. Data yang sudah ada tetap tersimpan." → **Putuskan** / Batal. Sesudahnya kembali ke panduan menghubungkan.
- Bila intervals.icu tidak menjawab, koneksi di PACEY tetap diputus dan muncul: "Izin di intervals.icu belum tercabut. Cabut sendiri di pengaturan intervals.icu."

## 2. Hubungkan
- OAuth satu-satunya jalan untuk pengguna. Isian API key hanya untuk admin selama OAuth belum dipasang. Pengguna lain di keadaan itu melihat "Koneksi belum tersedia. Coba lagi nanti."

## 3. Hapus akun
- Paling bawah Pengaturan, terpisah dari Keluar: tombol teks **Hapus akun**. Terbuka di tempat:
  - "Semua datamu dihapus: ride, program, obrolan, dan ingatan coach. Tidak bisa dibatalkan."
  - "Kamu langsung keluar dan tidak bisa masuk lagi. Penghapusan selesai paling lama 30 hari."
  - Isian "Ketik HAPUS untuk melanjutkan" → tombol merah **Hapus akun saya** / Batal.
- Sesudahnya pindah ke `/masuk?akun=dihapus` dengan pesan "Akunmu dihapus. Datamu selesai dihapus paling lama 30 hari."

## 4. Masuk dengan akun nonaktif
- Kata sandi benar tetapi akun nonaktif atau dihapus → "Akun ini tidak aktif. Hubungi orang yang mengundangmu."

## 5. Batasan
- Kata HAPUS harus persis. Fokus masuk ke konfirmasi dan kembali ke tombolnya saat batal. Target ≥44 px, 320 px, teks 200%, terang dan gelap.
