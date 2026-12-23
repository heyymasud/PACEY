---
title: Brief layar — Stok fueling saya (`/stok-fueling`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

# Brief: Stok fueling saya (`/stok-fueling`) — PACEY

Task: S4-04 (FR-FUE-05, FR-FUE-08). Mode: **Operate**. Visual: DESIGN.md, tanpa arah baru.

## 1. Tugas & pengguna
- Malam, setelah belanja: menandai yang ada di rumah supaya rencana ride memakai barang itu.

## 2. Susunan
1. Judul "Stok fueling saya" + satu kalimat: "Rencana makan saat ride memakai yang kamu centang."
2. **Cari** (menyaring daftar saat mengetik).
3. **Daftar item**: baris centang selebar layar: nama, porsi, gram karbo ("Pisang ambon · 1 buah sedang · 12 g karbo"). Yang dicentang di atas, lalu makanan, lalu produk. Satu tap langsung tersimpan.
4. **Tambah item sendiri** (terbuka di tempat): nama, porsi, gram karbo per porsi dari label. Tombol **Tambah ke stok** (oranye).
   - Bila pengguna punya alergi, vegetarian, atau pantangan: kotak centang "Sesuai alergi dan pantanganku: {vegetarian, kacang}". Tidak dicentang → item tersimpan tetapi tidak pernah masuk rencana, dan ini ditulis di barisnya.
5. Kaki: sumber angka (TKPI Kemenkes, label produk).

Item yang bertentangan dengan pantangan, atau bahannya tidak diketahui pasti, tidak tampil di daftar. Jumlahnya ditulis: "4 item disembunyikan karena alergi atau pantanganmu."

Pintu masuk: kartu Sebelum ride dan Pengaturan.

## 3. State
| State | Perilaku |
|---|---|
| Memuat / gagal | Kerangka / banner galat + "Coba lagi" |
| Stok kosong | "Belum ada yang dicentang. Rencana memakai contoh dari daftar." |
| Pencarian tanpa hasil | "Tidak ada {kata}." + ajakan tambah item sendiri |
| Gagal menyimpan centang | Centang kembali seperti semula + pesan galat |
| Kondisi medis (BR-FUE-06) | Banner: rencana karbo dimatikan, ikuti saran dokter/ahli gizi; daftar tetap bisa diatur |
| Karbo tidak masuk akal (≤0 atau >200 g per porsi) | Pesan di kolomnya |

## 4. Batasan
- Item milik sendiri hanya terlihat pemiliknya (RLS). Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover.
- Slice: `_pages/fueling-stock`, `entities/fuel-item`.
