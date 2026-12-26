---
title: Brief layar — Onboarding & skrining (`/onboarding`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22
---

> 2026-12-24 (Tahap 7 Grafit): pilihan bahasa di layar 1 dihapus sampai ada bahasa kedua. Layar 4 dibagi dua di tempat: "tubuh dan tempat tinggal", lalu "sepeda dan makanan"; tetap satu langkah dan dikirim sekaligus. Bila terkunci, tombolnya "Lanjut, program tetap dikunci" dengan bentuk biasa. Layar 8 dibuka dengan minggu dan dial sesi pertama.

# Brief: Onboarding & skrining (`/onboarding`) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Task: S2-02 (FR-ONB-02/03/04/05/07/08/11/13/16, BR-SAF-07) dan S2-03 (FR-ONB-06, BR-SAF-08, BR-PRG-12). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- Pemilik (R0), lalu teman undangan (R1): baru login pertama kali, di HP, belum tahu istilah latihan. Ingin segera punya program.
- Sukses: dari layar pertama sampai jadwal tersimpan ≤5 menit; ditutup di tengah → lanjut dari layar terakhir (EC-ONB-01).

## 2. Bentuk
- **Satu pertanyaan besar per layar**, satu tombol oranye "Lanjut" di bawah, "Kembali" di atas. Tanpa bilah navigasi aplikasi.
- Penunjuk "Langkah 3 dari 9" berupa teks + baris 9 segmen tinta (terisi/kosong). Bukan ring, bukan persentase.
- "Lanjut" selalu menyimpan ke server dulu, baru pindah layar. Kembali tidak menghapus isian.

## 3. Layar
| # | Judul | Isi |
|---|---|---|
| 1 | Kenalan dulu | Yang akan ditanyakan, ±5 menit, bisa berhenti kapan saja. Bahasa: Indonesia (Inggris menyusul). Tautan kebijakan privasi |
| 2 | Hubungkan intervals.icu | 3 langkah bernomor + tautan: buat akun → hubungkan perangkat → beri izin. OAuth bila sudah aktif; selama belum, form ID atlet + API key. Tombol "Cek koneksi" menampilkan ride terakhir & nama perangkat. **"Lewati dulu"** selalu ada (AC-ONB-01) |
| 3 | Pakai alat apa? | Jenis sensor HR: pergelangan / chest strap / armband, masing-masing satu kalimat; nama perangkat opsional, terisi dari intervals.icu bila ada |
| 4 | Tentang kamu | Tahun lahir (diketik atau dipilih dari daftar yang tersaring), jenis kelamin, berat, tinggi; cari kelurahan; sepeda (road/MTB/gravel/harian); vegetarian; alergi (kacang, gluten, susu, telur, seafood, kedelai, + tulis lainnya); pantangan lain |
| 5 | Cek kesehatan | Disclaimer medis (§ 4) → 6 pertanyaan ya/tidak → hasil |
| 6 | Mau ke mana? | Target utama (wajib) + sekunder (opsional): Naik performa, Bugar, Turun berat badan. Persiapan event belum ditampilkan (R1) |
| 7 | Kapan bisa gowes? | 7 hari: bisa/tidak + maksimal menit (awal 60, langkah 15, min 30); hari ride panjang (dari hari yang bisa); jam gowes langkah 30 menit, awal 05.30 |
| 8 | Program pertamamu | Ringkasan hari gowes + tombol "Susun programku" → penjelasan & daftar sesi. Rincian: brief `hari-ini.md` § 5 |
| 9 | Pasang di layar utama | Langkah iPhone (Safari) atau Android (Chrome) sesuai perangkat, yang lain bisa dibuka. Di bawahnya tombol "Nyalakan notifikasi" (S5-05, boleh dilewati) |

Layar 8 menggabungkan "titik awal" dan "hasil program" (PRD § 8.1 no. 7–8), dibangun di S3-03. Setelah layar 9, pengguna masuk ke Hari ini.

## 4. Skrining (draf versi "1", belum ditinjau dokter)
**Disclaimer:** "PACEY bukan layanan medis. Saran di sini tidak menggantikan dokter. Kalau ragu dengan kondisimu, tanya dokter sebelum mulai latihan."

1. Apakah kamu punya penyakit jantung atau tekanan darah tinggi?
2. Apakah kamu pernah merasakan nyeri dada?
3. Apakah kamu pernah pusing sampai hilang keseimbangan, atau pingsan?
4. Apakah kamu punya penyakit kronis lain, atau rutin minum obat?
5. Apakah kamu punya cedera tulang atau sendi?
6. Apakah dokter pernah melarang atau membatasi olahragamu?

- Tidak ada jawaban bawaan; semua wajib dijawab. Satu "ya" → berisiko → program terkunci.
- Nomor 1 atau 4 "ya" → penanda kondisi medis (saran makan hanya umum, BR-FUE-06). Perlu ditinjau dokter bersama teksnya (OQ-09).
- **Hasil berisiko** (banner `istirahat`): "Program dikunci dulu. Konsultasikan ke dokter sebelum mulai latihan. Setelah diizinkan, centang di bawah untuk membuka program." + kotak centang **"Saya sudah diizinkan dokter"** + tombol "Buka program". Onboarding tetap bisa dilanjutkan tanpa mencentang.
- Mengisi ulang dengan semua "tidak" **tidak** membuka kunci; hanya centang izin dokter yang membuka. Tanggalnya dicatat.

## 5. State
| State | Perilaku |
|---|---|
| Memuat | Kerangka judul + field kosong, tanpa spinner |
| Menyimpan | Tombol nonaktif "Menyimpan…" |
| Isian salah | Pesan per field, fokus ke field salah pertama; isian lain tetap |
| Gagal simpan / offline | Banner galat "Belum tersimpan. Periksa koneksi lalu coba lagi."; isian tetap |
| Tersimpan, muat ulang gagal | Banner "Sudah tersimpan" di atas isi layar + tombol "Muat ulang", mengambil fokus. Tidak pernah "Belum tersimpan" |
| Koneksi ditolak | "intervals.icu menolak kredensial ini. Periksa lagi isinya."; tetap bisa dilewati |
| Kelurahan tidak ada di BMKG | "Prakiraan cuaca belum ada untuk X. Kami pakai Y, kelurahan terdekat di kota yang sama." (EC-ONB-02) |
| Sesi habis | Ke `/masuk`, lalu kembali ke layar yang sama |

## 6. Aturan akses
- Onboarding belum selesai → semua layar dalam aplikasi mengarah ke `/onboarding`. Sudah selesai → `/onboarding` mengarah ke Hari ini (Pengaturan sampai S3-04, `ROUTES.home`).
- Layar tidak bisa dilompati lewat API (termasuk skrining).
- Usia di bawah 18, atau yang baru 18 di tahun berjalan (hanya tahun lahir yang disimpan), ditolak dengan pesan jelas: aturan remaja baru ada di R2 (BR-SAF-09).

## 7. Batasan
- Kontrol asli browser (radio, checkbox, select, number; kecuali daftar tahun lahir, combobox ARIA di `BirthYearField`), diberi gaya token; target ≥44 px; 320 px dan teks 200% tanpa gulir samping; terang & gelap.
- Komponen baru di `shared/ui`: `ChoiceField` (radio/checkbox bergaris grid) dan `SelectField`. Lainnya memakai yang ada.
- Panduan koneksi memakai langkah bernomor + ikon, bukan tangkapan layar intervals.icu (mudah usang).
- Ditambah manifest PWA + ikon "P" sederhana (tinta di atas kaca LCD) supaya ikon di layar utama layak.
- Kebijakan privasi diperbarui di task yang sama: profil, kelurahan, pantangan makanan, jawaban skrining, dan kode kelurahan yang ditanyakan ke BMKG.

## Tambahan: pantangan makanan (disetujui pemilik 2026-12-23)
Berlaku di onboarding langkah 4 dan Pengaturan → Profil (formulir yang sama).

1. **Pola makan** (centang): Vegetarian · Halal saja · Tanpa kafein. "Tanpa alkohol" tidak dibuat: tercakup Halal saja.
2. **Alergi makanan** (centang): kacang, gluten, susu, telur, seafood, kedelai.
3. **Alergi atau pantangan lain**: ketik satu, lalu Tambah atau Enter; tiap isian punya tombol Hapus. Isian yang belum ditambahkan ikut tersimpan saat Simpan. Bantuan: "Hanya dicocokkan dengan nama bahan. Tetap cek sendiri bahannya."
4. "babi" tersimpan sebagai Halal saja.
