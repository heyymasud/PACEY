---
title: Brief layar — Hari ini (`/hari-ini`), check-in, dan hasil program
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22 (susunan sesi dulu; program pertama disusun lewat tombol)
---

> 2026-12-24 (Sprint 7): ditambah blok 112/119 selama bendera merah dan "Lapor gejala darurat" setelah check-in "Sakit"; rinciannya di [brief Coach](coach.md).

# Brief: Hari ini (`/hari-ini`), check-in pagi, hasil program — PACEY

Task: S3-04 (FR-DSB-01…04, AC-DAT-03, NFR-USA-02, NFR-PRF-02), S3-05 (FR-DSB-05), S3-03 (FR-ONB-09/10, AC-ONB-03). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- Subuh, di HP, sebentar: "hari ini ngapain, dan badanku siap tidak?" Terjawab tanpa menggulir.
- Malam/akhir pekan: melihat sisa minggu, tren, dan ride terakhir.

## 2. Susunan (atas → bawah)
1. **Judul**: "Hari ini" + tanggal ("Selasa, 22 Desember").
2. **Peringatan** (hanya bila ada): bendera merah / terkunci (+ centang izin dokter) / istirahat / koneksi terputus. Paling banyak dua, yang paling gawat di atas.
3. **Sesi hari ini**, bidang terbesar di layar: nama awam sesi (Barlow Condensed besar) → durasi + rentang HR target → satu kalimat kenapa. Sesi berat menampilkan bloknya ("2 × 10 menit di Zona 3").
4. **Check-in** "Badanmu hari ini?": 4 tombol sebaris (2×2 di 320 px atau teks besar): Segar, Biasa, Pegal, Sakit. Satu tap langsung tersimpan, bisa diganti, boleh dilewati.
5. **Kondisi tubuh**: Tidur · HR istirahat · Kesegaran (label + %). Cuaca: lihat [adaptif harian](adaptif-harian.md).
6. **Minggu ini**: penjelasan coach, lalu 7 baris hari (hari, sesi, durasi); hari ini ditandai blok terbalik. Beban minggu: "140 dari 210" + batang datar bergaris.
7. **Tren 6 minggu**: garis Kebugaran, angka sekarang, dan perubahannya; Kesegaran di bawahnya. Grafik SVG sederhana, punya ringkasan teks.
8. **Ride terakhir** (5): tanggal, durasi, jarak, beban; label kepatuhan (S5; kosong untuk ride bebas dan hari yang belum selesai); tiap baris membuka Insight-nya.
9. Kaki: "Terakhir sinkron 05.10" + tombol **Sync sekarang** + tautan intervals.icu.
10. (S4) Sesi hari ini punya tombol "Lihat rencana ride"; setiap baris sesi di "Minggu ini" membuka `/sesi/[id]` ([brief Sesi](sesi.md)).

- Desktop: kolom baca yang sama, bidang data berdampingan.
- **Oranye** hanya untuk "Hubungkan intervals.icu" saat belum terhubung. Selain itu layar ini tidak punya aksi utama, jadi tidak ada oranye.
- Navigasi: Hari ini, Coach, Notifikasi, Pengaturan.

## 3. Istilah (semua memakai "?")
| Tampil | Istilah | Penjelasan |
|---|---|---|
| Kebugaran | CTL | Rata-rata beban latihan sekitar 6 minggu. Naik pelan berarti badan makin siap. |
| Kesegaran | Form (TSB) dibagi CTL | Selisih kebugaran dan kelelahan, dalam persen. Minus sedang itu wajar saat latihan. |
| Beban | Training load | Gabungan lama dan beratnya ride menurut detak jantung. |
| HR istirahat | Resting HR | Detak jantung saat istirahat. Naik beberapa hari bisa tanda belum pulih. |
| HR target | Zona HR | Jaga detak jantung di rentang ini. |

Nama sesi: Istirahat, Pemulihan, Endurance santai, Ride panjang, Tempo, Interval. Label Kesegaran: Segar (> 5%), Seimbang (−10…5), Sedikit lelah (−30…−10), Lelah (< −30).

## 4. State
| State | Perilaku |
|---|---|
| Memuat | Kerangka bidang bergaris, tanpa spinner |
| Gagal | Banner galat + "Coba lagi" |
| Belum terhubung (AC-ONB-01) | Banner info + tombol ke Pengaturan; sesi tetap tampil |
| Terputus | Banner perhatian "Koneksi intervals.icu terputus" + ke Pengaturan |
| Data belum ada | "Belum ada data", bukan 0. CTL 0 → Kesegaran tidak tampil (AC-DAT-03) |
| Hari istirahat | "Istirahat" sebagai sesi utama, tanpa durasi dan HR |
| Terkunci | Tidak ada sesi sama sekali (BR-PRG-12); banner izin dokter |
| Program sedang disusun | "Programmu sedang disusun. Buka lagi beberapa menit lagi." |
| Check-in Sakit | Banner istirahat: "Istirahat dulu. Sesi hari ini tidak perlu dikejar." + nyeri dada, pingsan, atau sesak: hubungi 112/119. Sesi hari itu langsung menjadi istirahat; lihat [adaptif harian](adaptif-harian.md) |
| Setelah OAuth | "intervals.icu terhubung" / "Belum terhubung" di atas |

## 5. Layar hasil program (onboarding langkah 8 dari 9)
- Judul "Program pertamamu". Ringkasan hari gowes yang dipilih + "Setelah disusun, perubahan jadwal baru berlaku minggu depan." + tombol oranye **"Susun programku"**. AI hanya berjalan setelah tombol ditekan (keputusan pemilik), sekali per pengguna.
- Menyusun: tombol nonaktif "Menyusun…" + "Bisa sampai satu menit."
- Hasil: penjelasan "Kenapa programmu begini", daftar hari yang sama dengan § 2 no. 6, dan "Lanjut" oranye. Kalibrasi disebut jelas: "Minggu kenalan".
- Terkunci: banner izin dokter; setelah dicentang tombol "Susun programku" muncul; "Lanjut" tetap bisa tanpa mencentang.
- Gagal (jaringan/server): banner galat, tombol "Susun programku" bisa ditekan lagi. AI yang gagal bukan kegagalan: program cadangan tampil.

## 6. Batasan
- ≤3 detik di Fast 4G (NFR-PRF-02): satu permintaan `GET /api/today`, tanpa pustaka grafik.
- Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse. Fokus tidak berpindah setelah check-in; hasilnya diumumkan `role="status"`.
- Slice: `entities/training-day` (data & daftar minggu, dipakai Hari ini dan onboarding); sisanya hanya dipakai satu layar, jadi tinggal di `_pages/today`.
