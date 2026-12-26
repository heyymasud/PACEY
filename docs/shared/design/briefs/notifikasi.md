---
title: Brief layar — Notifikasi (`/notifikasi`) dan izin notifikasi
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

> 2026-12-24 (Tahap 7 Grafit): daftar dikelompokkan **Hari ini**, **Kemarin**, dan **Sebelumnya** (dengan tanggal di barisnya), tiap jenis punya ikon; ikon yang belum dibaca terisi penuh di samping teks "Baru". Tombol **Nyalakan notifikasi** memakai bentuk biasa supaya kabar terbaru lebih menonjol.

# Brief: Notifikasi (`/notifikasi`) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Task: S5-05 (FR-NTF-01/02, FR-ONB-13, AC-NTF-01, EC-NTF-01). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- "Tadi ada kabar apa?" Push tidak dijamin sampai, jadi semua notifikasi selalu ada di sini.
- Sekali saja: menyalakan notifikasi di HP ini.

## 2. Susunan (atas → bawah)
1. Judul **Notifikasi**.
2. **Notifikasi di perangkat ini**: hanya tampil bila belum aktif. "Dapat kabar begitu analisa ride-mu siap." + tombol oranye **Nyalakan notifikasi**. Izin browser baru diminta setelah tombol ini ditekan.
3. **Daftar**, terbaru di atas (30 terakhir): judul (Barlow Condensed), isi, waktu. Seluruh baris bisa diketuk dan membuka layar terkait. Yang belum dibaca: garis tinta tebal di kiri + teks "Baru".
4. Kaki, bila sudah aktif: "Notifikasi aktif di perangkat ini" + tautan teks **Matikan**.

- Membuka layar ini menandai semuanya sudah dibaca; penanda "Baru" tetap terlihat selama layar terbuka.
- Navigasi utama: Hari ini, Coach, Notifikasi, Pengaturan. Ikon Notifikasi memuat jumlah yang belum dibaca.
- Tombol yang sama ada di langkah terakhir onboarding, di bawah panduan pasang ke layar utama.

## 3. State
| State | Perilaku |
|---|---|
| Kosong | "Belum ada notifikasi. Kabar pertama datang setelah ride berikutnya." |
| Memuat / gagal | Kerangka bidang bergaris / banner galat + "Coba lagi" |
| iPhone belum di layar utama (EC-NTF-01) | Tombol diganti panduan pasang ke layar utama yang sama dengan onboarding |
| Izin ditolak | "Notifikasi diblokir untuk PACEY. Izinkan lewat pengaturan browser atau HP, lalu buka layar ini lagi." |
| Browser tidak mendukung | Kalimat singkat; kotak notifikasi tetap jalan |
| Baru dinyalakan | Notifikasi uji "Notifikasi PACEY aktif" dikirim ke perangkat, supaya terbukti sampai |

## 4. Yang dikirim di Sprint 5
Analisa ride siap, program & laporan mingguan, dan koneksi intervals.icu terputus. Sejak Sprint 6 juga pesan pagi, cuaca malam, keselamatan, dan tidak aktif (BR-NTF-04). Antara 21.00 dan 05.00 push dikirim tanpa suara (Android; iPhone mengikuti mode Fokus).

## 5. Batasan
- Isi push tidak memuat angka kesehatan (bisa terbaca di layar kunci).
- Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse.
- Slice: `_pages/notifications`, `features/push-subscribe`, `entities/notification` (dipakai halaman dan navigasi).
