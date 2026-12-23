# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **R0 — pemilik (satu-satunya pengguna)**: pesepeda pemula (<1 tahun), road, MTB/gravel, dan commute; tanpa power meter dan indoor trainer; memakai jam/perangkat apa pun yang tersinkron ke intervals.icu. Ingin tahu harus latihan apa, paham datanya, dapat umpan balik setelah ride, dan tahu fueling.
- **R1 — teman pesepeda** yang diundang pemilik: level dan perangkat beragam (jam, bike computer).
- **R2 (belum didetailkan)**: remaja + wali, pengguna publik.

Situasi pakai (semua dikonfirmasi pemilik):
1. **Pagi sebelum gowes** — di HP, cepat: sesi hari ini, kondisi tubuh, peringatan keselamatan, cuaca/kualitas udara, rencana fueling.
2. **Di jalan saat ride (berhenti sebentar)** — melirik jadwal fueling dan rentang zona HR; layar di bawah terik matahari, satu tangan, mungkin bersarung tangan.
3. **Setelah ride** — membaca insight, memberi "rasa ride", bertanya ke coach.
4. **Malam / akhir pekan** — program minggu, laporan mingguan, chat lebih panjang, pengaturan.

## Product Purpose

Pelatih sepeda berbasis AI untuk pemula di Indonesia: menyusun program adaptif berpanduan HR, menjelaskan setiap ride, mengatur fueling dengan makanan lokal, dan menjaga keselamatan. Sukses R0 (8 minggu): ≥70% sesi berlabel Sesuai/Sebagian, ≥80% insight & jawaban chat dinilai 👍, 0 cedera akibat program dan 0 saran yang melanggar aturan keselamatan, CTL naik dengan ramp patuh.

## Positioning

Mesin aturan deterministik memegang semua angka keselamatan, kepatuhan, dan fueling; AI hanya memilih di dalam pagar dan menjelaskan dengan bahasa awam. Konteks Indonesia: Bahasa Indonesia, panas-lembap (heat index), kualitas udara, prakiraan BMKG, makanan lokal. Bisa ditanya "kenapa", tidak seperti app pelatihan berbayar berbahasa Inggris.

## Operating Context

- Data latihan & wellness hanya dari intervals.icu; grafik lengkap tetap di intervals.icu (app memberi ringkasan + tautan).
- Semua sesi bisa dijalankan outdoor dengan panduan HR saja; tidak ada panduan real-time saat ride.
- Notifikasi push: insight siap, pengingat pagi, cuaca malam; iPhone butuh iOS ≥16.4 + Add to Home Screen.
- Tidak terikat merek perangkat: fitur dirumuskan per kemampuan/jenis sensor.

## Capabilities and Constraints

- Web app PWA mobile-first, juga dipakai di desktop; tanpa mode offline.
- Teks UI Bahasa Indonesia (R0); Inggris di R1 lewat kamus terjemahan.
- Istilah teknis (CTL, ATL, zona, beban) tampil dengan nama awam + penjelasan "?".
- Di luar lingkup: Strava, hitung kalori/log makanan harian, indoor trainer, fitur sosial/leaderboard, app native.
- Stack sudah ditetapkan di `docs/shared/guideline/architecture.md` (Next.js, Tailwind v4, FSD).

## Brand Commitments

- **Nama produk: PACEY** (keputusan pemilik 2026-12-21; menutup OQ-02 PRD).
- **Suara**: santai, hangat, lugas — seperti teman yang paham latihan; **tegas dan tidak dilunakkan untuk keselamatan** (peringatan, bendera merah, saran ke dokter, nomor darurat 112/119). Nada coach default "santai" (Formal/Tegas di R1).
- Atribusi "Sumber: BMKG" di setiap tampilan prakiraan.

## Evidence on Hand

Belum ada testimoni, data pengguna, atau aset visual. Jangan mengarang testimoni, angka pengguna, atau klaim medis. Rujukan nutrisi: TKPI dan label produk (daftar: `docs/shared/requirement/fuel-items.md`).

## Product Principles

1. Keselamatan dulu: aturan memutuskan, AI menjelaskan; peringatan selalu jelas.
2. Satu jawaban yang bisa dijalankan hari ini lebih berharga dari banyak data.
3. Jelaskan "kenapa" dengan bahasa awam; tidak ada jargon tanpa penjelasan.
4. Jujur soal keterbatasan data (HR rusak, data tidak ada, cuaca tidak tersedia).
5. Pemula harus bisa konsisten: aksi cepat (1 tap), tidak menghakimi.

## Accessibility & Inclusion

- Kontras teks WCAG 2.1 AA (≥4,5:1).
- Zona, label kepatuhan, dan level keselamatan selalu teks + ikon, tidak hanya warna.
- Target sentuh ≥44×44 px (dipakai saat berhenti di jalan, mungkin bersarung tangan).
- Terbaca di luar ruangan di bawah sinar matahari.
- Browser: Android Chrome terbaru-2, iOS Safari ≥16.4, desktop utama.
