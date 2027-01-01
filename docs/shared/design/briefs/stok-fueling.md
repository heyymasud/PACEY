---
title: Brief layar — Stok fueling saya (`/stok-fueling`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

> 2026-12-24 (Tahap 7 Grafit): tombol kembali ke Pengaturan, atau ke sesinya bila dibuka dari sana (`?sesi=`); tiap kelompok punya ikon.

# Brief: Stok fueling saya (`/stok-fueling`) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S4-04 (FR-FUE-05, FR-FUE-08). Mode: **Operate**. Visual: DESIGN.md, tanpa arah baru.

## 1. Tugas & pengguna
- Malam, setelah belanja: menandai yang ada di rumah supaya rencana ride memakai barang itu.

## 2. Susunan
1. Judul "Stok fueling saya" + satu kalimat: "Rencana makan saat ride memakai yang kamu centang."
2. **Cari** (menyaring daftar saat mengetik).
3. **Daftar item**: baris centang selebar layar: nama, porsi, gram karbo ("Pisang ambon · 1 buah sedang · 12 g karbo"). Tiga kelompok berjudul: **Minuman**, **Gel & bar**, **Makanan** (keputusan pemilik 2026-12-23); yang dicentang di atas dalam kelompoknya. Kelompok bisa dibuka/tutup dan awalnya tertutup; judulnya menyebut isi stoknya ("1 dari 5 dicentang: Pocari Sweat 500 ml") atau jumlah itemnya. Mencari membuka semua kelompok yang cocok ("3 cocok") dan menyembunyikan yang lain; menghapus pencarian mengembalikan keadaan buka/tutup semula. Satu tap langsung tersimpan, tanpa tombol Simpan; toast "Tersimpan." tampil 2,5 detik di atas bilah navigasi.
4. **Tambah item sendiri** (terbuka di tempat): nama, porsi, gram karbo per porsi dari label, dan kelompoknya (Minuman, Gel & bar, atau Makanan; wajib dipilih, tanpa pilihan bawaan). Tombol **Tambah ke stok** (oranye).
   - Bila pengguna punya alergi, vegetarian, atau pantangan: kotak centang "Sesuai alergi dan pantanganku: {vegetarian, kacang}". Tidak dicentang → item tersimpan tetapi tidak pernah masuk rencana, dan ini ditulis di barisnya.
5. Sumber angka (TKPI Kemenkes, label produk), tepat di bawah daftar makanan (sejak 2027-01-01).

Item yang bertentangan dengan pantangan, belum terbukti sesuai, atau disembunyikan pengguna masuk kelompok **Disembunyikan** di bawah, dengan alasannya ("Belum terbukti halal", "Mengandung susu", "Kamu sembunyikan"). Disetujui pemilik 2026-12-23:
- Ikon mata di tiap baris menyembunyikan item dan mengeluarkannya dari stok.
- **Tampilkan** meminta pengguna memastikan sudah membaca bahannya, dengan menyebut pantangan yang harus sesuai. Tanpa konfirmasi bila item hanya disembunyikan sendiri.
- Item terkurasi yang jelas memuat alergen atau isian pengguna tidak punya tombol Tampilkan.
- Pantangan baru membuat item yang pernah ditampilkan harus dicek ulang.
- Bila ada isian bebas, banner "Cek sendiri bahannya" menyebut isian yang tidak bisa dipastikan.

Pintu masuk: kartu Sebelum ride dan Pengaturan.

## 3. State
| State | Perilaku |
|---|---|
| Memuat / gagal | Kerangka / banner galat + "Coba lagi" |
| Stok kosong | "Belum ada yang dicentang. Rencana memakai contoh dari daftar." |
| Pencarian tanpa hasil | "Tidak ada {kata}." + ajakan tambah item sendiri |
| Item baru tersimpan, daftar gagal dimuat ulang | Dicoba sekali lagi, lalu banner galat + "Coba lagi" |
| Gagal menyimpan centang | Centang kembali seperti semula + pesan galat |
| Kondisi medis (BR-FUE-06) | Banner: rencana karbo dimatikan, ikuti saran dokter/ahli gizi; daftar tetap bisa diatur |
| Karbo tidak masuk akal (≤0 atau >200 g per porsi) | Pesan di kolomnya |

## 4. Batasan
- Item milik sendiri hanya terlihat pemiliknya (RLS). Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover.
- Slice: `_pages/fueling-stock`, `entities/fuel-item`.
