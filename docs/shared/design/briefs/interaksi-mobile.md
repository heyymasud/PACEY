---
title: Brief interaksi mobile (sheet, dialog, action sheet, toast)
domain: shared
type: design
---

# Brief: interaksi mobile

Status: pemilik meminta langsung diimplementasikan lewat impeccable di sesi tersendiri (2026-12-26). Sudah dibangun 2026-12-26 (task UX-01…06 di sprint-checklist); temuannya di [audit](../audits/interaksi-mobile.md).

## Masalah

Pemilik: "temanya sudah ok, cuma web-nya masih terkesan murahan". Pesan hasil, formulir, dan konfirmasi terbuka di sela halaman, jadi isi terdorong dan layar terasa seperti dokumen. Contoh: "Sudah, ambil datanya" memunculkan kalimat di dekat tombolnya; "Ubah" Jadwal di Pengaturan memanjangkan halaman sampai lebih dari 3.000 px di HP. Toast hanya ada di Stok fueling; dialog hanya di Lapor gejala.

## Arah

Dunia Grafit tetap: warna, huruf, dan permukaan tidak diganti. Yang berubah adalah tempat munculnya sesuatu.

| Komponen | Dipakai untuk | Tidak dipakai untuk |
|---|---|---|
| **Toast** | Hasil aksi yang sudah selesai atau gagal: tersimpan, ride masuk, sesi dipindah, tautan disalin. Satu dalam satu waktu; gagal bertahan sampai ditutup dan punya "Coba lagi" bila bisa | Peringatan keselamatan; galat isian |
| **Bottom sheet** | Mengubah atau mengisi sesuatu: semua baris "Ubah" di Pengaturan, pindah/ganti sesi, tambah item fueling, penjelasan "?" | Formulir panjang yang punya halaman sendiri: onboarding, event baru |
| **Action sheet** | Memilih satu dari beberapa aksi atas satu benda: sesi, event, ingatan coach, pengguna di Admin | Pilihan yang perlu penjelasan panjang |
| **Dialog** | Keputusan berakibat besar: keluar, hapus akun, batalkan event, nonaktifkan pengguna, buang perubahan | Kabar biasa |

Tetap di halaman: peringatan keselamatan, bendera merah, program terkunci, koneksi terputus, dan galat di bawah isian yang salah. Semua itu harus terlihat terus, bukan lewat sebentar.

## Perilaku

- Sheet naik dari bawah dengan pegangan, judul, dan tombol simpan yang selalu terlihat. Ditutup lewat geser ke bawah, ketuk luar, tombol kembali Android, Esc, atau X. Bila ada isian yang belum disimpan, muncul dialog "Buang perubahan?".
- Gagal menyimpan: sheet tetap terbuka, isian tidak hilang, pesannya di atas tombol simpan.
- Saat proses berjalan, tombolnya sendiri menunjukkan proses. Hasilnya lewat toast.
- Desktop ≥1024 px: sheet dan action sheet menjadi dialog di tengah.
- Gerak ±250 ms dan mati saat gerak dikurangi. Fokus masuk ke sheet dan kembali ke pemicunya. Toast dibacakan pembaca layar. Target sentuh ≥44 px.

## Tambahan dari audit

- Toast tampil di lapisan paling atas. Bila lembar terbuka, toast sebaris di bawah judul lembar dan tidak menutupi isinya; kabar berhasil check-in "Sakit" menunggu lembar lanjutannya tertutup. Aksi di dalam lembar menampilkan galatnya di lembar itu.
- Pilihan tunggal tanpa akibat lain (bahasa, nada coach, tampilan, avatar) langsung tersimpan saat ditekan; tidak perlu tombol simpan.
- "Tersimpan tapi layar gagal dimuat ulang" tetap di halaman (`StaleNotice`), karena angkanya masih yang lama.
- Pemilih file bawaan browser diganti satu tombol berbahasa Indonesia.
- Sinkron berkata jujur: menunggu sampai datanya benar-benar berubah, lalu menyebut ada ride baru atau tidak. Terlalu cepat menekan lagi = kabar biasa, bukan kegagalan.
- Usulan coach dan cuaca (Setuju / Tolak) tetap di halaman: itu isi yang menunggu keputusan, bukan hasil aksi.
- Event baru punya halaman sendiri: `/event/baru`.

## Pengaturan

Satu baris = satu tombol penuh: ikon, nama, nilai sekarang, panah. Tidak ada lagi tautan "Ubah" bergaris bawah. Jadwal memakai tombol −/+ per hari, tujuh hari terlihat dalam satu sheet.

## Batasan

Memakai `<dialog>` bawaan browser, tanpa pustaka baru. Komponen ada di `shared/ui`; layar yang sudah ada dipindahkan ke sana, dan pola lama (`SettingsRow` yang membuka di tempat, pemberitahuan `glass` di atas halaman) dihapus. Teks dan aturan keselamatan tidak berubah.

## Urutan

1. Komponen dasar, toast, dan Hari ini.
2. Pengaturan.
3. Sesi, Event, Insight, Coach, Stok fueling, Ingatan, Admin.
