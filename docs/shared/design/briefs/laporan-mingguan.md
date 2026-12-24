---
title: Brief layar — Laporan mingguan (`/laporan/[weekStart]`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

> 2026-12-24 (Tahap 7 Grafit): § 2 nomor 2 diganti "4 ride" sebagai tulisan terbesar, "221 menit gowes saat laporan ini dibuat. Rencananya 4 sesi, 235 menit.", lalu minggu itu sebagai lingkaran per hari (`days` dari API, status terkini). "Peringatan lelah" memakai banner perhatian. "Lihat program di Hari ini" menjadi tombol utama. Tab Notifikasi menyala.

# Brief: Laporan mingguan (`/laporan/[weekStart]`) — PACEY

Task: S5-05 (UF-05, BR-NTF-01). Halaman sendiri: keputusan pemilik 2026-12-23. Mode: **Read**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
Minggu malam, dari notifikasi: "minggu ini gimana, dan minggu depan ngapain?"

## 2. Susunan (atas → bawah)
1. Tautan **Notifikasi** (kembali), judul "Laporan minggu", di bawahnya "14–20 Desember".
2. Dua bidang data berdampingan: **Ride** "3 dari 4 sesi" dan **Waktu** "180 dari 240 menit".
3. **Ulasan coach** minggu itu.
4. **Minggu depan**: penjelasan program barunya + tautan "Lihat program di Hari ini".

Pintu masuk: notifikasi "Program barumu siap". Data hanya dari `GET /api/reports/weekly/:weekStart` yang sudah ada.

## 3. State
Memuat: kerangka bidang. Gagal: banner galat + "Coba lagi". Belum ada laporan: "Laporan minggu itu belum ada" + ke Hari ini. Minggu tanpa rencana: "3 ride", tanpa "dari".

## 4. Batasan
Tanpa oranye, 320 px, teks 200%, terang & gelap. Slice: `_pages/weekly-report`.
