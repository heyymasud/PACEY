---
title: Brief layar — Hari ini, setelah jam ride
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-24
---

# Brief: Hari ini, setelah jam ride

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Asal: temuan 4 di [audit independen](../audits/uiux-independen.md). Menambah satu keadaan di bidang sesi [Hari ini](hari-ini.md). Susunan bagian lain tidak berubah.

## 1. Masalah
Sesi 16.00–16.40 selesai jamnya, tetapi pukul 19.30 layar masih menampilkan dial dan "Lihat rencana ride". Pengguna yang sudah gowes tidak tahu kenapa ride-nya belum tampil. Yang belum gowes tidak tahu harus apa.

## 2. Kapan tampil
Semua syarat ini terpenuhi:
- Jam mulai + durasi sesi hari ini sudah lewat. Batasnya sama dengan hilangnya saran cuaca, jadi tidak ada angka baru.
- Sesinya bukan istirahat dan belum selesai.
- Belum ada ride hari ini yang masuk.
- Program tidak terkunci dan tidak dijeda.

Lewat tengah malam, layar sudah menampilkan hari baru.

## 3. Isi
Kartu rencana tetap utuh: nama sesi, jam, target, dial, dan "Lihat rencana ride". Jam yang lewat tidak berarti rencananya selesai; pengguna bisa baru mau berangkat atau masih di jalan. Pertanyaannya satu baris di kaki kartu itu (keputusan pemilik 2026-12-26; sebelumnya kartu ini menggantikan rencana).

```
┌──────────────────────────────────┐
│ Tempo                            │
│ 16.00–16.40              ( dial )│
│ [      Lihat rencana ride      ] │
├──────────────────────────────────┤
│ Sudah gowes?                   › │
│ Ride-mu belum masuk.             │
└──────────────────────────────────┘
```

Diketuk, terbuka lembar "Sudah gowes?":
- Keterangan: "Ride-mu belum masuk. Kalau dibiarkan, besok pagi sesi ini dicatat terlewat."
- **Sudah, ambil datanya** (tombol utama lembar)
- **Unggah file ride**
- **Belum, pindah ke …**

**Sudah, ambil datanya** sama dengan "Sinkronkan sekarang", termasuk batas sekali per 5 menit.
- Lembarnya langsung tertutup. Selama menunggu, barisnya berputar: "Mengambil data terbaru…".
- Ride masuk: barisnya hilang dan kartunya menjadi sesi selesai dengan "Lihat hasil ride".
- Belum ada: "Ride-mu belum masuk juga. Pastikan jam atau bike computer-mu sudah mengirimnya ke intervals.icu, lalu coba lagi beberapa menit lagi."

**Belum, pindah ke …** menyebut hari kosong terdekat di minggu ini: "besok", atau nama harinya.
- Hari itu harus kosong dan tidak membuat dua sesi berat berurutan (BR-PRG-02).
- Hari yang dicentang di jadwal dan cukup waktunya didahulukan. Bila tidak ada, hari istirahat lain ikut ditawarkan, karena jadwal tidak menahan geser oleh pengguna (BR-PRG-07; keputusan pemilik 2026-12-24).
- Istirahat karena peringatan badan, cuaca, atau pilihan pengguna tidak ditawarkan.
- Tidak pernah bertukar dengan sesi lain, karena sesi itu akan jatuh ke hari ini yang jamnya sudah lewat.
- Satu ketukan, tanpa konfirmasi. Hasilnya diumumkan: "Tempo dipindah ke Jumat, 25 Desember." Bisa digeser lagi dari halaman Sesi.

## 4. Keadaan
| Keadaan | Perilaku |
|---|---|
| Tidak ada hari kosong | Tombol pindah tidak tampil |
| Sesi berat | Kalimat terakhir: "Kalau dibiarkan, besok pagi sesi ini dicatat terlewat dan dicarikan hari lain bila ada." (BR-PRG-05) |
| intervals.icu belum terhubung atau terputus | Tanpa tombol ambil data dan tanpa kalimat "dicatat terlewat", karena sesi tidak dinilai terlewat. Bannernya sudah menawarkan hubungkan. Bila juga tidak ada hari kosong, barisnya tidak tampil |
| Ada usulan cuaca atau zona | Tombol utama layar milik usulan itu; baris dan lembarnya tidak berubah |
| Peringatan Perhatian atau Istirahat | Bannernya tetap di atas dan tidak berubah |
| Pindah ditolak server | Lembarnya tetap terbuka, alasannya lewat toast, dan layarnya dimuat ulang |
| Jatah sinkron habis atau baru saja ditekan | Pesan yang sudah ada sekarang |

## 5. Tidak termasuk
- Menandai sesi selesai tanpa ride. Penilaian tetap dari data ride.
- Notifikasi malam.
- Halaman Sesi. Geser dan Ganti di sana tetap seperti sekarang.

## 6. Teknis
- `server/today` menambah satu isian: tawaran setelah ride berikut hari kosong terdekat, memakai `readFreeDays` yang sudah ada. Tidak ada tabel atau aturan baru.
- Pemanggil API geser pindah dari `_pages/session` ke `features/move-session`, karena dipakai dua halaman.

## 7. Selesai bila
1. Uji server: tampil tepat setelah jam selesai; tidak tampil bila ada ride, terkunci, dijeda, atau istirahat; hari yang ditawarkan selalu lolos aturan geser.
2. Di browser: kedua tombol, ride yang belum masuk, galat, 320 px, teks 200%, terang dan gelap, keyboard.
3. Semua gerbang proyek lolos.
