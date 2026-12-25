---
title: Status penerimaan R0
domain: shared
type: test-report
---

# Status penerimaan R0 (2026-12-24)

Kode: `53f0669`, sudah di produksi. **33 dari 35 AC R0 lulus, 2 belum terbukti, 0 gagal.** AC berlabel R1 (CHT-04, GAM, EVT, ADM) di luar R0.

Cara uji: **U** = Vitest; **S** = skenario HTTP ke build produksi lokal dengan AI asli dan intervals.icu tiruan.

## Kriteria penerimaan (PRD § 15)

| AC | Status | Bukti |
|---|---|---|
| AC-ONB-01 | Lulus | U `server/profile`, S |
| AC-ONB-02 | Lulus | U `server/screening`, S (kunci, lalu izin dokter) |
| AC-ONB-03 | Lulus | U `server/program`, `server/rules/program`, S |
| AC-ONB-04 | Lulus | U `server/profile`, S |
| AC-DAT-01 | **Belum terbukti** | Butuh OAuth yang disetujui intervals.icu (S0-02) |
| AC-DAT-02 | **Belum terbukti** | Jadwal polling 15 menit diuji (U `server/sync`); ride nyata yang masuk sendiri dan push ≤20 menit belum terjadi |
| AC-DAT-03 | Lulus | U `server/rules/freshness`, `server/today` |
| AC-DAT-04 | Lulus | U `server/session/zone-card`, S |
| AC-PRG-01, 02 | Lulus | U `server/rules/program` |
| AC-PRG-03 | Lulus | U `server/ai/program`, `server/program` |
| AC-PRG-04 | Lulus | U `server/daily`, `server/rules/adjust` |
| AC-PRG-05 | Lulus | U `server/session`, `server/rules/session-change` |
| AC-PRG-06 | Lulus | U `server/daily` "ride bebas berat (BR-PRG-06)", `server/rules/adjust` |
| AC-INS-01, 03, 05 | Lulus | U `server/rules/compliance` |
| AC-INS-02 | Lulus | U `server/rules/compliance`, `server/rules/insight` |
| AC-INS-04 | Lulus | U `server/insight`, `server/rules/compliance` |
| AC-INS-06 | Lulus | U `server/ai/insight-check`, S |
| AC-FUE-01, 02 | Lulus | U `server/fueling`, `server/rules/fueling`, S |
| AC-FUE-03 | Lulus | U BR-FUE-03 di `server/chat`, `server/rules/chat-guard`, `server/ai` |
| AC-FUE-04 | Lulus | U `server/fueling`, `server/rules/fueling` |
| AC-CHT-01, 02 | Lulus | U `server/chat`, S |
| AC-CHT-03 | Lulus | S, `ai-smoke` |
| AC-QLT-01 | Lulus | U `server/chat`, S |
| AC-SAF-01 | Lulus | U `server/daily`, `server/rules/safety` |
| AC-SAF-02, 04 | Lulus | U `server/rules/safety` |
| AC-SAF-03 | Lulus | U `server/chat`, `server/rules/red-flag`, S (AI tidak dipanggil) |
| AC-WEA-01 | Lulus | U `server/daily`, `server/rules/weather` |
| AC-WEA-02 | Lulus | U `server/rules/weather` |
| AC-NTF-01 | Lulus | U `server/push` |

## Kebutuhan non-fungsional

| NFR | Status | Hasil |
|---|---|---|
| PRF-01 insight ≤20 menit | Belum terbukti | Sama dengan AC-DAT-02 |
| PRF-02 Hari ini ≤3 detik | Lulus di lokal | Fast 4G + CPU 4×: 1,5 detik tanpa cache, 0,8 detik dengan cache; muatan pertama setelah server dinyalakan 2,9–3,0 detik. Produksi: `/masuk` menjawab dalam 0,09–0,15 detik; halaman Hari ini di HP belum diukur |
| PRF-03 chat ≤5 detik | **Sebagian** | Produksi (Groq) 5 jawaban, selesai paling lama 1,7 detik. Saat jatuh ke cadangan Gemini: 3,2–7,6 detik sampai kata pertama; 2 dari 4 lewat batas |
| API-01 <90 request/hari | Belum bisa dinilai | Produksi: 59 (22 Des, tidak penuh), 79 (23 Des). Tujuh hari penuh 23–29 Des bisa dinilai **2026-12-30** |
| MNT-01, 02 | Lulus | Angka T3 dari `config_value`; `prg.phase_weeks.bangun` belum berpengaruh (arsitektur § 3.3) |
| SEC-01, 02 | **Sebagian** | Lihat S8-04: login SSH dengan kata sandi masih menyala (keputusan pemilik) |
| PRV-02, AIS-01 | Lulus | U `server/ai`, `server/chat`, `server/rules/chat-guard` |
| REL-04 backup | **Tidak dipenuhi** | R0 dirilis tanpa backup, risiko diterima pemilik 2026-12-24 |
| ACC-01…03 | Lulus | Kontras teks terendah 6,28:1; target ≥44 px; tanpa gulir samping di 320 px teks 200%. Belum dicoba dengan pembaca layar |
| CMP-01 | **Sebagian** | Android: pesan pagi dan notifikasi uji sampai ke HP pemilik. iOS ≥16.4 belum dicoba |
| USA-01 onboarding ±5 menit | Lulus | Pemilik <5 menit (2026-12-22) |
| USA-02 istilah teknis | Lulus | InfoTip juga di Insight dan Ringkasan |

## Belum dicoba di produksi

Setuju di chat, simpan ingatan, 👍/👎, sembunyikan/tampilkan di Stok fueling, pesan cuaca malam. Lapor gejala tidak dicoba di akun pemilik karena mengunci program; sudah diuji dengan akun lokal.

## Kualitas ulasan ride

Diperbaiki 2026-12-25: mesin aturan menentukan isi ulasan, AI menceritakannya, dan hanya bagian yang ditolak yang diganti kalimat bawaan. Dengan 12 bentuk ride buatan, Gemini lolos 24 dari 24 (sebelumnya juga 24 dari 24, tetapi 9 isinya salah atau tidak berdasar; sekarang 0 menurut pembacaan Claude). Di Groq 6 dari 6 ulasan terbit, 3 di antaranya memakai kalimat bawaan untuk sarannya. Ulasan masih bisa tertunda bila jatah model gratis habis: Groq hanya 100 permintaan per hari. Target "berguna ≥80%" hanya bisa dinilai dari 👍/👎 pemilik.
