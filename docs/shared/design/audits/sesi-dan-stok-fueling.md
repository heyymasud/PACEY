---
title: Audit impeccable — Sesi dan Stok fueling saya
domain: shared
type: design-audit
---

# Audit `/impeccable audit` — Sesi (`/sesi/[id]`), Stok fueling saya (`/stok-fueling`) (2026-12-23)

| # | Dimensi | Skor | Temuan utama |
|---|---|---|---|
| 1 | Aksesibilitas | 4 | Hasil geser/ganti `role="status"` dan fokus ke judul; penolakan `role="alert"`; field salah pertama difokuskan; target ≥44 px (diukur) |
| 2 | Performa | 3 | Satu request per layar, tanpa pustaka baru; waktu muat di Fast 4G belum diukur untuk dua layar ini |
| 3 | Responsif | 4 | 320 px pada teks 100% & 200% tanpa gulir samping (diukur); 375 px dan 1280 px dilihat |
| 4 | Theming | 4 | Hanya token; terang & gelap dilihat |
| 5 | Integritas implementasi | 4 | `detect.mjs` 0 temuan; oranye hanya "Setuju" dan "Tambah ke stok" |
| **Total** | | **19/20** | Excellent |

**Integritas implementasi: lulus.** Temuan, semuanya diperbaiki:
- **[P1]** Centang pengaman berbunyi "Aman untuk vegetarian, kacang", bisa dibaca "aman untuk dimakan bersama kacang" → "Sesuai alergi dan pantanganku: vegetarian, kacang".
- **[P1]** Pesan gagal menyimpan centang berada di atas daftar, tidak terlihat saat menggulir → menempel di atas bilah navigasi.
- **[P2]** Fokus hilang setelah "Pakai ini" karena barisnya diganti → pindah ke judul "Bawa".

State yang dijalankan di browser: jadwal 90 menit dengan km, 45 menit (hanya minum), stok kosong, stok terisi, ganti item, geser ditolak, geser berhasil (bertukar hari), usulan → Setuju, vegetarian + alergi kacang, formulir item kosong, item sendiri tersimpan, kondisi medis, gagal menyimpan. Kursor pointer di semua kontrol (diukur). Tanpa temuan kritis.

Tidak dilihat di browser: kecepatan belum diketahui, dan heat index ≥32°C (data cuaca baru ada di S6-02); keduanya diuji di Vitest.

## Audit ulang Sesi, setelah perbaikan audit Sprint 5 (2026-12-23)

Skor tetap **19/20** (performa 3: waktu muat di Fast 4G masih belum diukur). `detect.mjs` 0 temuan. Satu temuan, sudah diperbaiki:
- **[P1]** Ganti item fueling berhasil tetapi muat ulang gagal: pesannya muncul 307 px di atas layar dan formulir lama tetap terbuka, jadi tampak tidak terjadi apa-apa. Sekarang memakai `StaleNotice` ("Sudah tersimpan" + "Muat ulang") yang mengambil fokus; geser sesi memakai banner yang sama.

Dijalankan di browser: ganti sesi dan geser ke hari yang dimatikan di Pengaturan (keduanya berhasil), ganti item dan geser dengan muat ulang gagal, coba lagi gagal, lalu pulih. Diukur dengan banner tampil: 320 px pada teks 100% & 200% dan 1280 px tanpa gulir samping, target ≥44 px, kursor pointer, kontras teks terendah 6,7:1 (terang) dan 7,3:1 (gelap).
