---
title: Audit impeccable — Insight, Notifikasi, Laporan mingguan
domain: shared
type: design-audit
---

# Audit `/impeccable audit` — Insight (`/insight/[id]`), Notifikasi (`/notifikasi`), Laporan mingguan (`/laporan/[weekStart]`) (2026-12-23)

| # | Dimensi | Skor | Temuan utama |
|---|---|---|---|
| 1 | Aksesibilitas | 4 | Hasil rasa ride `role="status"`; jumlah belum dibaca terbaca pembaca layar; label = ikon + teks; target ≥44 px (diukur). Belum dicoba dengan pembaca layar |
| 2 | Performa | 3 | Satu request per layar, tanpa pustaka baru di browser; waktu muat di Fast 4G belum diukur (S8-03) |
| 3 | Responsif | 4 | 320 px pada teks 200% tanpa gulir samping atau teks meluber (diukur); 375 px dan desktop dilihat |
| 4 | Theming | 4 | Hanya token; terang & gelap dilihat |
| 5 | Integritas implementasi | 4 | `detect.mjs` 0 temuan |
| **Total** | | **19/20** | Excellent |

**Integritas implementasi: lulus.** Temuan, semuanya diperbaiki:
- **[P1]** Gagal menyalakan notifikasi menampilkan pesan browser berbahasa Inggris → kalimat Indonesia dengan jalan keluarnya.
- **[P1]** Menyalakan notifikasi gagal bila antrean lambat, padahal perangkat sudah terdaftar → notifikasi uji diantrekan setelah jawaban dikirim.
- **[P2]** Paragraf meluber di 320 px pada teks 200% → `wrap-break-word` di kerangka aplikasi.
- **[P2]** Nama sesi terpotong di Hari ini saat sesi selesai → tata letak baris diperbaiki.

State yang dijalankan di browser: ride dengan HR rusak dan tanpa HR (4 ride asli pemilik, akun uji lokal), dua ride sehari, rasa ride tersimpan, ride tidak ditemukan, notifikasi belum dibaca/dibaca, nyala/mati/gagal/diblokir, laporan, langkah pasang di onboarding, Pengaturan. Kursor pointer di semua kontrol (diukur). Tanpa temuan kritis.

Tidak dibuktikan di browser: push nyata (izin notifikasi diblokir di browser uji; API push dipalsukan) dan perubahan label setelah rasa ride (diuji di Vitest + DB).
