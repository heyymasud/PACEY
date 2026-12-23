---
title: Audit layar — Adaptif harian (Hari ini, Sesi, Pengaturan, Insight, Laporan, Privasi)
domain: shared
type: design-audit
---

# Audit layar: Adaptif harian (Sprint 6)

`/impeccable audit` oleh peninjau independen, 2026-12-23. Dicek di 375 px dan desktop, terang dan gelap, 320 px, teks 200%, serta kursor dan hover.

| Layar | Skor saat ditinjau (/20) |
|---|---|
| Hari ini | 15 |
| Sesi | 15 |
| Pengaturan | 20 |
| Insight | 20 |
| Laporan mingguan | 19 |
| Kebijakan privasi | 19 |

Skor diberikan sebelum perbaikan dan tidak dinilai ulang. Temuan: 1 CRITICAL, 11 WARNING, 9 INFO. CRITICAL dan semua WARNING diperbaiki:

- Usulan cuaca Minggu malam untuk hari Senin tidak tampil di Hari ini (CRITICAL).
- Panel Cuaca dobel di Sesi; tap "Pilek saja" hilang saat penyimpanan sebelumnya berjalan; usulan yang tidak berlaku macet di layar.
- Hasil tombol diumumkan `role="status"` dan fokus pindah ke judul saat tombolnya hilang.
- Lokasi Open-Meteo di kebijakan privasi (Swiss) dan saran minum di tips panas.

Setelah perbaikan dilihat ulang di browser oleh pembuatnya: Hari ini 375 px terang dan desktop gelap, Sesi 375 px gelap, Pengaturan 375 px terang. Tidak ada gulir samping, target ≥44 px, kursor pointer di semua tombol. Level peringatan dibaca dari ikon, kata, dan garis tebal, bukan warna saja.
