---
title: Brief layar — Pengaturan (`/pengaturan`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22
---

> 2026-12-24 (Sprint 7): ditambah baris Ringkasan (`/ringkasan`); rinciannya di [brief Coach](coach.md).

> 2026-12-24 (Tahap 2 Grafit): ditambah baris **Tampilan** (Ikuti HP, Terang, Gelap). Langsung berlaku saat dipilih, tanpa Simpan, dan hanya di perangkat ini.

> 2026-12-24 (Tahap 7 Grafit): dikelompokkan **Latihan** (Jadwal, Target, Jeda program, Stok fueling, Ringkasan), **Tentang kamu** (Profil, Perangkat), dan **Aplikasi** (Koneksi, Tampilan). Baris Bahasa dan Nada coach diganti satu kalimat sampai pilihannya ada.

# Brief: Pengaturan (`/pengaturan`) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S2-05 (FR-ONB-12, BR-PRG-13, AC-ONB-04, EC-PRG-04, BR-NTF-03). Mode: **Operate**. Visual: DESIGN.md, tanpa arah baru.

## 1. Tugas
- Mengubah satu hal lalu pergi: jadwal berubah, ganti sensor, berat badan baru. Dibuka malam atau akhir pekan.

## 2. Bentuk
- Satu halaman di dalam `AppShell`. Tiap bagian = satu baris: nama + ringkasan nilai sekarang + "Ubah". "Ubah" membuka formulir **di tempat**, satu bagian pada satu waktu; formulirnya sama persis dengan onboarding.
- Bagian: **Jadwal · Jeda program · Target · Profil · Perangkat · Koneksi intervals.icu · Tampilan · Bahasa · Nada coach**.
- Tombol utama "Simpan" hanya di formulir yang terbuka; "Batal" mengembalikan nilai lama.

## 3. Perilaku
- Setelah simpan Jadwal/Target/Profil: "Tersimpan. Berlaku mulai program minggu depan; minggu ini tidak berubah." (BR-PRG-13, AC-ONB-04). Perangkat, bahasa, nada: "Tersimpan."
- Profil: kelurahan baru ikut mengubah zona waktu (BR-NTF-03).
- Bahasa: Indonesia; Inggris tampil nonaktif "menyusul". Nada: Santai; Formal & Tegas tampil nonaktif "menyusul" (R1).
- Program terkunci → banner di paling atas berisi kotak centang izin dokter, sama dengan onboarding.
- Koneksi: status + ride terakhir + "Cek koneksi"; form API key bila belum terhubung atau terputus. Putus koneksi = R1.
- Tautan "Stok fueling saya" ([brief](stok-fueling.md), S4).
- Paling bawah: Keluar, tautan kebijakan privasi.

## 4. State
Memuat, menyimpan, isian salah, gagal simpan: sama dengan brief onboarding § 5. Memuat gagal → banner galat + "Coba lagi".

## 5. Batasan
- Target ≥44 px, 320 px, teks 200%, terang & gelap. Fokus pindah ke formulir saat dibuka dan kembali ke "Ubah" saat ditutup.
- Skrining ulang tidak ada di sini pada R0.
