---
title: Brief — memendekkan Hari ini (`/hari-ini`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-24
---

# Brief: memendekkan Hari ini — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Asal: [audit independen](../audits/uiux-independen.md) temuan 2, 6 (bagian Hari ini), dan 12. Isinya menggantikan "Susunan sejak 2026-12-24" di [brief Hari ini](hari-ini.md) butir 3–8.

## Masalah
Di 375 px halamannya 4.053 px, sekitar lima layar; mockup sekitar dua setengah. Kemajuan minggu tampil tiga kali, target detak dua kali, dan Kebugaran ada di paling bawah.

## Tujuan
- Pagi: sesi dan kondisi badan terjawab di dua layar pertama.
- Paling panjang **2.500 px** di 375 px pada hari biasa (tanpa peringatan, semua lipatan tertutup).
- Tidak ada data yang hilang. Yang jarang dibaca dilipat atau tetap ada di halaman Sesi.

## Susunan baru di HP (atas → bawah)
```
Hari ini / Kamis, 24 Desember
[ strip minggu ]
Tempo                16.00–16.40
          ( cakram )
2 × 10 menit sedang, detak 134–152.
[ Lihat rencana ride ]
Melatih tubuhmu bertahan …
27°C, terasa 30°C. Udara 119, …
Sumber: BMKG · CAMS lewat Open-Meteo

Badanmu hari ini?
[Segar][Biasa][Pegal][Sakit]
[ Tidur · Detak istirahat · Kesegaran ]

[ Minggu ini                     ]
[ 1 dari 4 sesi selesai  ▓▓░░░░  ]
[ Berikutnya: Pemulihan, Sabtu   ]
[ ▸ Lihat rencana minggu ini     ]

[ Kebugaran 21, naik dari 17     ]
[ grafik 6 minggu                ]
[ ▸ Tren Kesegaran               ]

[ Ride terakhir: grafik, angka   ]
[ Lihat ulasan coach           › ]
[ ▸ 4 ride sebelumnya            ]

Disinkronkan … · Sinkronkan sekarang
Buka intervals.icu
```

| Bagian | Sekarang | Menjadi |
|---|---|---|
| Detak target | Di bawah alasan sesi | Dihapus dari sini; sudah tertulis di kalimat sesi. Penjelasan "?" ada di halaman Sesi |
| Cuaca (357 px) | Kartu sendiri | Dua baris kecil di bawah sesi, dengan tautan sumber. Rincian angin dan "?" kualitas udara ada di halaman Sesi. Putusan dan larangan cuaca **tidak berubah** |
| Minggu ini + Rencana minggu ini (904 px) | Dua kartu | Satu kartu. Beban, penjelasan coach, dan daftar hari di dalam lipatan. Strip minggu membuka lipatan itu dan menggulir ke sana |
| Tren (608 px) | Dua kartu, paling bawah | Naik ke atas Ride terakhir. Kebugaran terbuka; Kesegaran dilipat karena nilai hari ini sudah ada di kondisi badan |
| Ride terakhir (751 px) | Satu besar dan empat baris | Satu besar; empat lainnya dilipat |
| Kaki | Tiga baris renggang | Status dan "Sinkronkan sekarang" sebaris bila muat |

## Daftar rencana (di dalam lipatan)
Tiga kolom tetap: hari ("Sel 22"), nama sesi, durasi. Awal nama sesi sejajar di semua baris. "Selesai" menjadi ikon centang di depan durasi, tetap dibacakan. Daftar yang sama dipakai di hasil onboarding, terbuka tanpa lipatan.

## Lipatan
- Tertutup setiap kali layar dibuka; pilihan tidak disimpan. Memakai `<details>` bawaan browser: bisa keyboard, dan dibacakan sebagai terbuka atau tertutup.
- Seluruh baris bisa ditekan, tinggi minimal 48 px, panahnya berputar saat terbuka.

## Keadaan
| Keadaan | Perilaku |
|---|---|
| Peringatan, terkunci, bendera merah, dijeda | Tidak berubah. Peringatan tidak pernah dilipat |
| Hari istirahat atau tanpa sesi | Baris cuaca tetap tampil di bawah kartu sesinya, dengan jam gowesnya |
| Saran cuaca saat ride berjalan | Tampil tebal di atas baris cuaca, seperti sekarang di panel |
| Kelurahan kosong atau cuaca tidak tersedia | Satu baris; tautan "Isi di Pengaturan" tetap ada |
| Belum ada ride atau tren | Satu kalimat, tanpa lipatan |

## Desktop
Baris 1: sesi di kiri; badan dan Minggu ini di kanan. Baris 2: Kebugaran di kiri, Ride terakhir di kanan. Tinggi kedua kolom di baris 1 menjadi hampir sama, sehingga ruang kosong 370 px hilang.

## Hasil (2026-12-24)
Tinggi 2.490 px tanpa kartu "Cuaca aman", dan sekitar 2.575 px saat kartu itu tampil: 75 px di atas target, dibiarkan karena putusan cuaca tidak boleh berubah. Baris cuaca memuat semua angka lama, termasuk angin, jadi hari istirahat pun tidak kehilangan data. "Terakhir sinkron" menjadi "Sinkron" supaya sebaris dengan tombolnya.

## Tidak termasuk
Tawaran "Sudah gowes?" setelah jam ride, posisi layar lain di desktop, dan halaman baru.

## Selesai bila
1. Tinggi ≤ 2.500 px di 375 px; tombol utama tetap terlihat seperti sebelumnya.
2. FR-DSB-01…05 tetap terpenuhi: semua data masih bisa dicapai dari layar ini, paling banyak satu tap.
3. Celah kolom di 1280 px ≤ 100 px saat lipatan tertutup.
4. Dicek di 320 px, teks 200%, terang dan gelap, keyboard, dan akun lelah, terkunci, dijeda, kosong.
5. Semua gerbang proyek lolos.
