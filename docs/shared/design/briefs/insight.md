---
title: Brief layar — Insight (`/insight/[id]`) dan rasa ride
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

> 2026-12-24 (Sprint 7): ditambah tombol "Tanya coach soal ride ini" dan penilaian Membantu/Tidak; rinciannya di [brief Coach](coach.md).

> 2026-12-24 (Tahap 8 Grafit): desktop dua kolom: angka dan grafik ride serta rasa ride di kiri; Kata coach, sesi berikutnya, dan Detail di kanan.

# Brief: Insight (`/insight/[id]`) — PACEY

> Urutan layar, Kata coach, dan Detail diganti [insight-alasan.md](insight-alasan.md) (2026-12-29).

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S5-03 (FR-INS-01/02/03/06/07, FR-FUE-03, AC-INS-06, UF-04), S5-04 (FR-INS-04). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- Baru selesai gowes, masih berkeringat, membuka dari notifikasi: "tadi sesuai rencana tidak, dan apa satu hal yang harus kuperbaiki?" Terjawab tanpa menggulir di 375 px.
- Malam, lebih santai: membaca data, makan apa setelah ride, dan sesi berikutnya.

## 2. Susunan sejak 2026-12-24 (mockup Grafit)
1. Tombol **Hari ini**, lalu judul layar = hasilnya: ikon + "Sesuai rencana" / "Sebagian sesuai" / "Belum sesuai" / "Ride bebas" / "30 dari 60 menit sejauh ini". Di bawahnya jenis sesi, tanggal, jam, dan "52 dari 60 menit". Catatan mesin aturan menyusul di sini.
2. **Detak jantung** (kaca): rata-rata per menit bergerak, diwarnai zonanya, dengan garis batas zona target (ride bebas: terendah dan tertinggi). Menit tanpa detak memutus garis, juga di rekaman yang rusak (2026-12-29). "88% di target" di judulnya bila ride-nya satu dan sesinya santai; selain itu di baris fakta. Keterbatasan data tampil di kartu yang sama. Tanpa grafik dan tanpa keterbatasan, kartunya tidak tampil.
3. **Angka ride** (cekungan): jarak, waktu, kecepatan, beban, detak tertinggi, detak rata-rata.
4. **Waktu di tiap zona**: nama, rentang bpm, menit, dan persen dari waktu yang detaknya terekam (dijelaskan di bawah judulnya), 5. **Rasanya bagaimana?**
6. **Kata coach**: penilaian, yang bagus, satu hal yang diperbaiki, "Tanya coach soal ride ini" (aksi utama), lalu Membantu/Tidak.
7. **Dampak ke program** dan sesi berikutnya dengan gambar kecilnya, 8. **Detail** tertutup, 9. "Buka di intervals.icu".

Ride yang diproses sebelum grafik ini ada dilengkapi 5 per malam, sampai 42 hari ke belakang. Isi tiap bagian dan keadaan di bawah tetap berlaku; urutan lama di bawah ini diganti urutan di atas.

## 2a. Susunan lama (sampai 2026-12-24)
1. Tautan **Hari ini** (kembali), judul "Ride Selasa, 22 Desember", di bawahnya durasi · jarak.
2. **Penilaian**, bidang terbesar: ikon + label besar **Sesuai / Sebagian / Belum sesuai**, lalu "52 dari 60 menit · 74% di zona target". Satu kalimat penjelas. Ride bebas: "Ride bebas", beban dihitung, tanpa label.
3. **Keterbatasan data** (bila ada), menempel di bawah penilaian: rekaman HR putus-putus, tidak ada HR, atau sensor pergelangan di MTB/gravel. Kalimat dari mesin aturan, bukan AI.
4. **Rasa ride**: 4 tombol sebaris (turun baris saat teks diperbesar): Ringan, Pas, Berat, Sangat berat. Satu tap langsung tersimpan dan bisa diganti. Label dihitung ulang di tempat; bila berubah, diumumkan "Penilaian berubah menjadi Sesuai".
5. **Yang bagus**: satu atau dua kalimat.
6. **Satu hal yang diperbaiki**: tepat satu, garis tinta 2 px supaya paling mudah ditemukan.
7. **Dampak ke program**: ada perubahan atau tidak, dan sesi berikutnya (tautan ke sesinya).
8. **Detail**, tertutup, dibuka dengan satu tap: menit per zona (batang datar bergaris + angka), beban, ride serupa sebelumnya, serta fueling dan makan setelah ride.
9. Kaki: tautan "Buka di intervals.icu".

- Tidak ada oranye: layar ini tidak punya aksi utama.
- XP (R1) belum tampil.

Pintu masuk: notifikasi, dan setiap baris "Ride terakhir" di Hari ini (sebelumnya langsung ke intervals.icu). Barisnya sekarang memuat label kepatuhan (ikon + teks).

## 3. Siapa menulis apa
| Bagian | Penulis |
|---|---|
| Label, angka, keterbatasan data, menit per zona, beban, fueling & makan setelah ride, dampak program | Mesin aturan |
| Kalimat penilaian, yang bagus, satu perbaikan, perbandingan dengan ride serupa | AI, diperiksa; bila gagal, kalimat bawaan |

AI tidak menerima data makanan atau pantangan, jadi tidak bisa menyarankan makanan yang salah.

## 4. State
| State | Perilaku |
|---|---|
| Beberapa ride di hari sesi | Satu label dari jumlahnya (BR-PRG-15): "60 dari 60 menit · 2 ride · 63% di zona target"; ride yang paling lama di atas zona disebut |
| Harinya belum lewat, waktunya belum terpenuhi | "30 dari 60 menit sejauh ini", tanpa label |
| Ride panjang dipecah, jeda ≥1 jam | Label tetap, dengan catatan bahwa sekali jalan lebih melatih daya tahan |
| Memuat / gagal | Kerangka bidang bergaris / banner galat + "Coba lagi" |
| AI belum selesai | Semua bagian tampil dengan kalimat bawaan + "Coach masih menulis ulasannya. Buka lagi nanti." |
| AI gagal sampai percobaan terakhir | Sama, dengan "Ulasan coach belum bisa dibuat. Ini ringkasan dari datamu." |
| HR rusak (sejak 2026-12-29) | Label dari durasi, tanpa "% di target". Grafik dengan celah dan waktu per zona tetap tampil; satu catatan: "19 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat", atau kalimat lonjakan tidak wajar. Coach menceritakan zona dari bagian yang terekam |
| HR tidak ada | Label dari durasi, tanpa grafik dan waktu per zona; keterbatasan disebut |
| MTB/gravel + sensor pergelangan | Tanpa rasa ride paling tinggi Sebagian: "Isi rasa ride supaya penilaiannya lengkap" |
| Ride jauh melebihi rencana (EC-INS-01) | Label tidak turun; kalimat pengingat beban lebih besar dari rencana |
| Panas (BR-INS-04) | Kalimat bahwa panas menaikkan HR |
| Kondisi medis (BR-FUE-06) | Fueling tanpa angka karbo + rujukan dokter/ahli gizi |
| Ride lama sebelum fitur ini | Tampil sebagai ride bebas dengan data yang ada, tanpa keterangan menunggu coach |
| Tidak ditemukan | "Ride tidak ditemukan" + kembali ke Hari ini |

## 5. Batasan
- Label = ikon + teks, tinta saja: Sesuai (centang), Sebagian (lingkaran separuh), Belum sesuai (garis datar). Tidak ada warna merah untuk menghakimi.
- Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse. Fokus tidak berpindah setelah memilih rasa ride.
- Slice: `_pages/insight` (rasa ride di dalamnya, karena hanya dipakai di sini), `entities/assessment` (label; dipakai Hari ini dan Insight).
