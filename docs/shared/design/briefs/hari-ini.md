---
title: Brief layar — Hari ini (`/hari-ini`), check-in, dan hasil program
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22 (susunan sesi dulu; program pertama disusun lewat tombol)
---

> 2026-12-24 (Sprint 7): ditambah blok 112/119 selama bendera merah dan "Lapor gejala darurat" setelah check-in "Sakit"; rinciannya di [brief Coach](coach.md).
> 2026-12-24 (audit UI/UX, disetujui pemilik): putusan cuaca tampil di bidang sesi, tepat di bawah nama sesi: "Cuaca aman", "Hati-hati", atau "Jangan berangkat jam 16.00". Hilang setelah jam gowes lewat; sarannya pindah ke panel cuaca. Sama di halaman Sesi.
> 2026-12-24 (perombakan UI/UX tahap 3, mockup Grafit disetujui pemilik): § 2 diganti susunan baru di bawah ini. Istilah lama dibaca lewat tabel di DESIGN.md.
> 2026-12-24 (audit independen, temuan 1, 4, 5; perbaikannya diminta pemilik): tombol utama harus terlihat tanpa menggulir. Cuaca aman pindah ke bawah tombol, larangan dan usulannya menjadi satu kartu, dan saran cuaca hilang setelah sesi mestinya selesai.
> 2026-12-24 (memendekkan layar, disetujui pemilik): butir 3–8 di bawah ini diganti [brief ringkas](hari-ini-ringkas.md).
> 2027-01-01 (disetujui pemilik): kondisi tubuh menjadi satu kartu tepat di bawah tombol "Badanmu hari ini?", tiga baris label dan nilai, catatan "Tanda lelah belum bisa dicek" di kakinya. Cuaca menjadi satu kartu, sumbernya di kaki kartu; bila kelurahan kosong atau prakiraan tidak ada, kalimatnya tampil di kartu yang sama.

## Susunan sejak 2026-12-24 (atas → bawah)
1. **Judul** dan tanggal, lalu peringatan atau usulan bila ada (paling banyak dua peringatan; aturannya tetap).
2. **Strip minggu**: satu lingkaran per hari program (kurang dari tujuh bila program mulai di tengah minggu). Terisi + centang = selesai, cincin emas = hari ini, cincin = terjadwal, silang = terlewat, titik = istirahat. Seluruh strip satu target sentuh ke "Rencana minggu ini".
3. **Sesi**: nama + jam mulai–selesai (atau label "Selesai") → dial → "2 × 10 menit sedang, detak 134–152" dan rasanya ("Napas mulai berat, masih bisa ngobrol pendek") → tombol → alasan → "detak target ?". Di layar pendek (tinggi ≤720 px, atau ≤808 px saat ada peringatan cuaca), tombolnya naik ke atas dial.
   - Dial: satu putaran = durasi; busur tebal = blok inti dengan menitnya bila muat (blok pendek hanya ditulis di bawah dial). Letak menit santai hanya gambaran karena program tidak menyimpan urutannya.
   - Cuaca **hati-hati atau tunda** tampil di atas dial, dan kalimat rasa latihan tidak tampil supaya tombolnya terlihat (tetap ada di halaman Sesi); **aman** di bawah tombol. Bila ada usulan untuk jam yang sama, putusan dan sarannya menyatu di kartu usulan. Setelah jam mulai lewat, sarannya hanya di panel cuaca, sampai sesinya mestinya selesai. Setelah sesi selesai, putusan cuaca tidak tampil.
   - "Lihat rencana ride" = tombol utama, juga saat sesi diringankan karena lelah. Menjadi tombol biasa bila ada usulan yang menunggu, intervals.icu belum terhubung, atau cuacanya tunda. Sesi selesai yang ride-nya sudah masuk: "Lihat hasil ride".
   - Peringatan Perhatian: "Tetap jalankan sesi asli" berupa tombol teks, supaya versi ringan yang menonjol.
4. **Badanmu hari ini?**, kondisi tubuh, cuaca.
5. **Minggu ini**: jumlah sesi selesai (sesi terlewat yang dipindah dihitung sekali), batang dan angka beban, sesi berikutnya. **Rencana minggu ini**: penjelasan coach dan daftar hari.
6. **Ride terakhir**: yang terbaru ditonjolkan (jenis sesi, grafik detak, jarak, waktu, kecepatan, sesuai mockup; bebannya di Insight), sisanya baris dengan beban.
7. **Tren 6 minggu**: Kebugaran dan Kesegaran, masing-masing angka, arah, satu kalimat arti, dan grafik area. Kalimatnya hanya menjelaskan arah, tidak menilai aman atau tidak.
   Saat terkunci atau bendera merah, butir 2, 3, dan 5 tidak tampil, juga selama layar memuat ulang.
8. Kaki: sinkron dan tautan intervals.icu.

# Brief: Hari ini (`/hari-ini`), check-in pagi, hasil program — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Task: S3-04 (FR-DSB-01…04, AC-DAT-03, NFR-USA-02, NFR-PRF-02), S3-05 (FR-DSB-05), S3-03 (FR-ONB-09/10, AC-ONB-03). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- Subuh, di HP, sebentar: "hari ini ngapain, dan badanku siap tidak?" Terjawab tanpa menggulir.
- Malam/akhir pekan: melihat sisa minggu, tren, dan ride terakhir.

## 2. Susunan lama (diganti 2026-12-24)
1. **Judul**: "Hari ini" + tanggal ("Selasa, 22 Desember").
2. **Peringatan** (hanya bila ada): bendera merah / terkunci (+ centang izin dokter) / istirahat / koneksi terputus. Paling banyak dua, yang paling gawat di atas.
3. **Sesi hari ini**, bidang terbesar di layar: nama awam sesi (Barlow Condensed besar) → durasi + rentang detak target → satu kalimat kenapa. Sesi berat menampilkan bloknya ("2 × 10 menit di Zona 3").
4. **Check-in** "Badanmu hari ini?": 4 tombol sebaris (2×2 di 320 px atau teks besar): Segar, Biasa, Pegal, Sakit. Satu tap langsung tersimpan, bisa diganti, boleh dilewati.
5. **Kondisi tubuh**: Tidur · Detak istirahat · Kesegaran (label + %). Cuaca: lihat [adaptif harian](adaptif-harian.md).
6. **Minggu ini**: penjelasan coach, lalu 7 baris hari (hari, sesi, durasi); hari ini ditandai blok terbalik. Beban minggu: "140 dari 210" + batang datar bergaris.
7. **Tren 6 minggu**: garis Kebugaran, angka sekarang, dan perubahannya; Kesegaran di bawahnya. Grafik SVG sederhana, punya ringkasan teks.
8. **Ride terakhir** (5): tanggal, durasi, jarak, beban; label kepatuhan (S5; kosong untuk ride bebas dan hari yang belum selesai); tiap baris membuka Insight-nya.
9. Kaki: "Disinkronkan 05.10" + tombol **Sinkronkan sekarang** + tautan intervals.icu.
10. (S4) Sesi hari ini punya tombol "Lihat rencana ride"; setiap baris sesi di "Minggu ini" membuka `/sesi/[id]` ([brief Sesi](sesi.md)).

- Desktop: dua kolom. Strip minggu selebar layar; sesi di kiri, tubuh, cuaca, dan Minggu ini di kanan; lalu Rencana minggu ini di samping Ride terakhir; Tren selebar layar.
- **Oranye** hanya untuk "Hubungkan intervals.icu" saat belum terhubung. Selain itu layar ini tidak punya aksi utama, jadi tidak ada oranye.
- Navigasi: Hari ini, Coach, Notifikasi, Pengaturan.

## 3. Istilah (semua memakai "?")
| Tampil | Istilah | Penjelasan |
|---|---|---|
| Kebugaran | CTL | Rata-rata beban latihan sekitar 6 minggu. Naik pelan berarti badan makin siap. |
| Kesegaran | Form (TSB) dibagi CTL | Selisih kebugaran dan kelelahan, dalam persen. Minus sedang itu wajar saat latihan. |
| Beban | Training load | Gabungan lama dan beratnya ride menurut detak jantung. |
| Detak istirahat | Resting HR | Detak jantung saat istirahat. Naik beberapa hari bisa tanda belum pulih. |
| detak target | Zona HR | Jaga detak jantung di rentang ini. |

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
