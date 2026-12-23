---
title: Audit layar — Coach (obrolan, ingatan, ringkasan, bendera merah, penilaian)
domain: shared
type: design-audit
---

# Audit layar: Coach (Sprint 7)

`/impeccable audit` dan tinjauan kode oleh peninjau independen, 2026-12-24. Peninjau membaca kode; pemeriksaan di browser dilakukan pembuatnya.

Temuan: 0 CRITICAL, 13 WARNING, 11 INFO. Semua WARNING diperbaiki, antara lain:

- Nomor 112/119 tidak tampil bila muat ulang gagal setelah gejala dilaporkan dari Hari ini. Sekarang tampil di puncak layar begitu laporan tersimpan, dan nomornya juga ada di form sebelum dikirim.
- Jawaban hilang bila muat ulang gagal, dan pesan yang sudah tersimpan diminta dikirim lagi setelah koneksi putus.
- Teks yang diketik sambil menunggu tertimpa; fokus hilang bersama tombolnya; elemen terfokus tertutup kotak tulis.
- Penolakan mesin aturan ikut dinilai 👍/👎.
- `/privasi` belum menyebut alasan jeda, nama makanan, dan jam gowes.

Pemeriksaan ulang oleh peninjau yang sama: 2 WARNING lagi (koneksi putus di tengah chat), diperbaiki; putaran terakhir **0 CRITICAL, 0 WARNING**.

| Skenario di browser (AI asli, akun uji lokal) | Hasil |
|---|---|
| Muat ulang gagal setelah jawaban selesai | Tanya dan jawab tetap tampil, kotak tulis kosong dan terfokus |
| Koneksi putus di tengah jawaban | "Coach sedang menulis…", lalu jawaban muncul sendiri; pesan tidak dobel |
| Putus lalu luring 6 detik | Menunggu, lalu jawaban tampil sekali |
| Pesan dihapus server karena AI gagal | Teks kembali ke kotak tulis dengan galat |
| Gejala dikirim saat koneksi putus | 112/119 tampil begitu tersambung |
| Lapor gejala dari Hari ini saat muat ulang gagal | Panel 112/119 di puncak layar dan menerima fokus |
| Pernyataan izin dokter | Program terbuka, fokus ke judul |

Dilihat: Coach 375 px terang dan gelap serta desktop terang dan gelap; ingatan, ringkasan, dan Insight 375 px gelap; Hari ini terkunci 375 px terang. Di Coach tidak ada gulir samping, target ≥44 px, dan kursor pointer di semua tombol. Ingatan (kosong) dan ringkasan juga dilihat di desktop terang.
