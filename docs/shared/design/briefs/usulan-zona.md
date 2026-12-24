---
title: Brief layar — Kartu usulan zona HR (Hari ini)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-24
---

# Brief: Usulan zona HR (Sprint 8) — PACEY

Task: S8-01 (FR-DAT-06, AC-DAT-04). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru. Melengkapi brief [Hari ini](hari-ini.md) dan memakai kartu keputusan dari [Adaptif harian](adaptif-harian.md).

- **Tugas & pengguna:** setelah ride keras, HR tertinggi melewati angka di intervals.icu lebih dari 3 bpm. Pemilik membuka Hari ini dan memutuskan sekali: angkanya masuk akal atau jamnya salah baca.
- **Tempat:** Hari ini, setelah banner, di posisi yang sama dengan usulan cuaca. Kalau dua-duanya ada, usulan cuaca dulu; zona muncul setelah cuaca diputuskan, supaya tetap satu tombol oranye. Tidak tampil saat program terkunci. Tanpa notifikasi sendiri.
- **Isi:**
  - Judul: "HR maksimalmu lebih tinggi"
  - Besar: "183 → 188 bpm"
  - Alasan: "Terbaca 188 bpm di ride Sab, 26 Des. Kalau setuju, batas semua zona ikut naik (Zona 2 sampai 144 bpm, tadinya 140) dan ditulis ke intervals.icu. Kalau angkanya janggal, misalnya jam longgar, pakai zona lama."
  - Tombol: **Setuju** (oranye) dan **"Tetap pakai zona lama"**
- **Hasil:** setuju → "Zona HR diperbarui. HR maksimal sebelumnya 183 bpm."; tolak → "Usulan ditolak. Kalau tadi sempat menekan Setuju, cek zona HR-mu di intervals.icu." Fokus ke judul halaman, diumumkan `role="status"`.
- **State:** intervals.icu mati atau batas permintaan habis → pesan galat di kartu, zona tidak berubah, tombol bisa ditekan lagi. Zona sudah diubah di intervals.icu sejak usulan dibuat → "Usulan itu sudah tidak berlaku", tidak ada yang ditulis. Kedaluwarsa setelah 48 jam seperti kartu lain. Yang sudah ditolak tidak diusulkan lagi kecuali terbaca angka yang lebih tinggi.
- **Batasan:** kalimat dari mesin aturan, bukan AI. Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse. Memakai `DecisionCard` yang ada; tanpa slice baru.
