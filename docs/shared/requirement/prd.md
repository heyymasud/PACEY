---
title: PRD — AI Cycling Coach
domain: shared
type: requirement
---

# PRD — AI Cycling Coach (nama kerja)

| | |
|---|---|
| Versi dokumen | 1.20 |
| Tanggal | 2026-12-21 |
| Status | Disetujui pemilik (2026-12-21) |
| Arsitektur | [Dokumen arsitektur](../guideline/architecture.md) |
| Sumber | [Discovery](../../DISCOVERY.md) (discovery ulang selesai 2026-12-21; § 1–6 berlaku, § Hipotesis lama = arsip) |

**Changelog**

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.20 | 2027-01-01 | Permintaan pemilik: minuman berkarbo diteguk sepanjang jalan dan tidak lagi dijadwalkan sekali habis (BR-FUE-08, AC-FUE-05 baru; § 8.5). Air putih selalu dibawa, tanpa perlu ada di stok (BR-FUE-09). Takaran ditulis dengan ukuran nyata, bukan "porsi" |
| 1.19 | 2027-01-01 | Keputusan pemilik: waktu gerak dan detak ride yang dijeda dikoreksi bila jam kecepatan dan jam detaknya bergeser (BR-INS-09 dan EC-DAT-10 baru; BR-INS-01, BR-INS-06, FR-DAT-05 disesuaikan). Ride lama yang sudah punya ringkasan detak dihitung ulang setelah rilis; XP mengikuti label barunya |
| 1.18 | 2026-12-29 | Keputusan pemilik: ulasan ride ditulis tangan dan dipilih mesin aturan, AI hanya di obrolan (FR-INS-01/02, NFR-REL-02); satu nada untuk ulasan (FR-CHT-08); judul bagian ketiga mengikuti hasil (BR-INS-07); alasan hasil dan Detail yang lengkap (§ 8.4); pertanyaan "Yang bikin berat apa?" (FR-INS-04); daftar sepeda dan bobotnya (FR-INS-08 baru) |
| 1.17 | 2026-12-29 | Permintaan pemilik: rekaman detak yang rusak tetap menampilkan grafik dan waktu per zona, dan tetap diulas coach dengan catatan (FR-INS-07, BR-INS-06). Waktu per zona memuat rentang bpm dan persen dari waktu yang terekam (§ 8.4). Label sesinya tetap dari durasi saja |
| 1.16 | 2026-12-25 | Keputusan pemilik (R1-C): OQ-17 ditutup; ambang tier 1.300/5.000/12.000/22.000/36.000 XP (BR-GAM-05, T3), isi misi, dan enam lencana disetujui |
| 1.15 | 2026-12-25 | Keputusan pemilik: R1 dibangun penuh tanpa menunggu hasil uji R0. Ambang tier (BR-GAM-05), pembuka fueling Terlatih (BR-FUE-02), dan pemetaan taper (BR-EVT-03) memakai angka awal sementara (T3) lalu disesuaikan dengan data R0. Gerbang membuka R1 untuk teman (§ 20) tidak berubah |
| 1.14 | 2026-12-25 | Keputusan pemilik (R1-A): OQ-18 ditutup, Admin bisa menonaktifkan dan mengaktifkan lagi akun tanpa menghapus datanya (FR-ADM-06, BR-ADM-05, AC-ADM-03); tautan undangan yang belum dipakai mati setelah 7 hari (BR-ADM-06, EC-ADM-02); persetujuan privasi muncul lagi bila kebijakannya berubah penting (FR-ONB-14) |
| 1.0 | 2026-12-21 | Versi awal dari hasil discovery ulang. Rilis R2 hanya digambarkan di tingkat roadmap; FR R2 didetailkan di revisi PRD sebelum R2 |
| 1.1 | 2026-12-21 | Disetujui pemilik. Tahap arsitektur menutup OQ-01 (zona ditulis ke intervals.icu), OQ-07 (wellness 2× pagi + saat app dibuka), OQ-10 (9Router; model gratis R0, berbayar wajib sebelum R1; anggaran $2 & kuota 20 pesan/hari), OQ-11 (Next.js + PostgreSQL di VPS Indonesia), OQ-12 (target NFR final). Diperbarui: FR-DAT-06, BR-CHT-03, NFR-PRF-01…03, NFR-CST-01, NFR-PRV-01, § 20 gerbang R1 |
| 1.2 | 2026-12-21 | Hasil audit konsistensi dengan arsitektur. Keputusan pemilik: OQ-03/04/05 ditutup dengan angka awal (BR-PRG-04/08/11/16); jam gowes berupa jam pasti (FR-ONB-08); pemanasan & pendinginan sesi berat tidak memengaruhi label (BR-INS-02); jendela polling 05.00–21.00 + tombol Sync sekarang (BR-DAT-01, FR-DAT-10 baru). Perbaikan: FR-DAT-02 (jadwal wellness), FR-DAT-07 (dedup), BR-INS-03 (dasar 15% = waktu bergerak), BR-INS-06 (durasi <80% & prioritas), BR-PRG-17 baru (turun berat, dari discovery), AC-DAT-02, NFR-REL-04 baru (backup), status sesi `dibatalkan` (§ 13.2) |
| 1.13 | 2026-12-25 | Laporan pemilik: Coach menolak pertanyaan minuman setelah ride. BR-CHT-01 diperjelas: makanan dan minuman apa pun di sekitar ride termasuk cakupan, juga produk di luar daftar terkurasi; pantangan dan kondisi medis dijaga kode, bukan AI |
| 1.12 | 2026-12-24 | Audit akhir R0: ingatan tidak bisa dikoreksi menjadi gejala darurat (BR-SAF-03, FR-CHT-05); label T3 di BR-PRG-08 berlaku untuk persentasenya, batas 4 hari adalah keputusan pemilik 2026-12-23. Keputusan pemilik: R0 dirilis tanpa backup (NFR-REL-04) |
| 1.11 | 2026-12-23 | Keputusan pemilik (Sprint 7): menghapus atau mengoreksi ingatan membuat AI tidak lagi menerima obrolan sebelum itu, obrolannya tetap terlihat (BR-CHT-05); chat boleh mengirim data tubuh dan flag kondisi medis ke AI gratis (NFR-PRV-02); gejala yang dinegasikan atau tidak jelas ditanyakan dulu tanpa AI, yang jelas langsung mengunci (BR-SAF-03; daftar istilah disetujui ulang 2026-12-24 setelah audit); tombol lapor gejala di Coach dan setelah check-in "Sakit"; tombol "Ganti sesi" memakai AI dengan cadangan mesin aturan (FR-PRG-07) |
| 1.10 | 2026-12-23 | Keputusan pemilik (Sprint 6): OQ-19 ditutup, cuaca malam 19.30 (FR-WEA-04); Perhatian = turun satu tingkat (BR-SAF-01); check-in "sakit" ditanya sekali lagi, pilek saja = sesi santai (BR-SAF-02/05); aturan jumlah notifikasi (BR-NTF-04); lanjut jeda di akhir minggu (BR-PRG-08); mulai ringan sampai ride pertama (BR-SAF-05); usulan cuaca hanya ke hari kosong (BR-WEA-02). Peluang hujan dihapus dari FR-WEA-01 karena BMKG tidak menyediakannya |
| 1.9 | 2026-12-23 | Keputusan pemilik: geser sesi tidak lagi ditolak oleh jadwal (BR-PRG-07, BR-PRG-09). Hari yang dipilih pengguna lebih baru daripada jadwal umumnya, dan sesi yang terlaksana di hari lain lebih baik daripada sesi yang hilang |
| 1.8 | 2026-12-23 | Keputusan pemilik: label kepatuhan menilai seluruh gowes di hari sesi, bukan satu ride (BR-PRG-15, EC-PRG-03); laporan mingguan punya halaman sendiri (UF-05) |
| 1.7 | 2026-12-23 | Keputusan pemilik: pantangan umum menjadi pilihan tetap (halal, tanpa kafein), isian lain satu per satu (FR-ONB-05); bukti dicatat per produk dan pengguna bisa menyembunyikan atau menampilkan item (BR-FUE-05) |
| 1.6 | 2026-12-23 | Keputusan pemilik (Sprint 4): OQ-06 dan OQ-08 ditutup ([daftar fueling](fuel-items.md)); saran minum menyebut kisaran 400–800 ml/jam sebagai perkiraan (BR-FUE-04); usulan ganti sesi dari mesin aturan sampai Coach dibangun (FR-PRG-07); item yang bahannya tidak pasti disembunyikan dari pengguna dengan alergi/pantangan (BR-FUE-05) |
| 1.5 | 2026-12-22 | Keputusan pemilik (Sprint 3): minggu pemulihan tanpa sesi berat (BR-PRG-04); zona HR sementara dari usia = 208 − 0,7 × usia dengan batas 60/70/80/90/100% (BR-PRG-16, angka awal T3); program pertama disusun setelah tombol ditekan, bukan otomatis (FR-ONB-10); AI R0 memakai tiga penyedia gratis berurutan: Groq, Google Gemini, OpenRouter |
| 1.4 | 2026-12-22 | Brief onboarding disetujui pemilik: usia <18 ditolak sampai R2 (FR-ONB-05); mengisi ulang skrining tidak membuka kunci, dan penanda kondisi medis = pertanyaan jantung/tekanan darah atau penyakit kronis/obat, draf sampai ditinjau dokter (BR-SAF-08, OQ-09) |
| 1.3 | 2026-12-22 | Keputusan pemilik: putus koneksi intervals.icu tidak lagi menghapus data otomatis (BR-ADM-03). Kebijakan privasi `/privasi` dimajukan ke R0 untuk pengajuan OAuth (S0-02); persetujuan eksplisit tetap R1 (FR-ONB-14). EC-DAT-08/09 ditambahkan; C2 dikoreksi |

## 0. Cara membaca dokumen ini

- **Kolom Rilis** pada FR: `R0` = MVP untuk pemilik saja; `R1` = klub (pemilik + teman via undangan); `R2` = produk publik. Fitur R1 tidak dibangun di R0 kecuali disebut sebagai syarat (mis. FR-DAT-09).
- **Prioritas** berlaku di dalam rilisnya: **Must** = wajib agar rilis itu dianggap selesai; **Should** = sebaiknya ada, boleh mundur 1 rilis; **Could** = bila sempat.
- **Angka berlabel "angka awal (T3)"** adalah titik mulai yang **akan dikalibrasi** saat uji coba R0. Implementasi wajib membuatnya **dapat diubah lewat konfigurasi** (NFR-MNT-02), bukan ditanam di kode.
- **Kode keputusan terbuka T1–T10** merujuk ke discovery § 6 dan dipetakan ke OQ di § 21.
- Teknologi (stack, hosting, model AI) diputuskan di [dokumen arsitektur](../guideline/architecture.md) § 0; PRD hanya mencatat ringkasannya di OQ-10/OQ-11.

### Glosarium

| Istilah di app | Istilah teknis | Definisi |
|---|---|---|
| Kebugaran | CTL | Rata-rata beban latihan ±42 hari (dari intervals.icu) |
| Kelelahan | ATL | Rata-rata beban latihan ±7 hari (dari intervals.icu) |
| Kesegaran | TSB / Form | CTL − ATL (dari intervals.icu) |
| Kesegaran % | Form % | (CTL − ATL) / CTL × 100, **dihitung app** (API tidak menyediakan) |
| Beban ride | hrTSS / training load | Beban satu aktivitas (dari intervals.icu) |
| Zona 1 Santai … Zona 5 Maksimal | Zona HR 1–5 | Rentang bpm milik pengguna (dari pengaturan zona intervals.icu) |
| Waktu bergerak | Moving time | Durasi aktivitas tanpa waktu berhenti |
| Sesi program | Planned session | Sesi yang dijadwalkan app untuk tanggal tertentu |
| Ride bebas | Unplanned ride | Aktivitas sepeda yang tidak dicocokkan ke sesi program (commute, group ride, santai) |
| Sesi berat | Hard session | Sesi Tempo atau Interval/Tanjakan (Zona 3–4) |
| Rasa ride | RPE (sederhana) | Input opsional: ringan / pas / berat / sangat berat |
| Label kepatuhan | Compliance | Sesuai / Sebagian / Belum sesuai (BR-INS-02) |
| Minggu kalibrasi | — | 1–2 minggu ride santai untuk pengguna tanpa riwayat cukup |
| Mode jeda | — | Program dihentikan sementara (sakit/cedera) |
| Level fueling | — | Standar atau Terlatih (BR-FUE-01/02) |
| Stok fueling saya | — | Daftar makanan/produk yang biasa dibawa pengguna |
| Pemilik / Admin | — | Founder; satu-satunya pengguna R0 dan satu-satunya pembuat undangan R1 |

## 1. Header

Lihat tabel di atas.

## 2. Latar belakang & masalah

| Kode | Masalah | Bukti / konteks |
|---|---|---|
| P1 | Pesepeda pemula tidak tahu harus latihan apa hari ini (jenis sesi, durasi, intensitas) | Pemilik pemula <1 tahun; masalah A di discovery § 1 |
| P2 | Data dari jam ada, tetapi istilahnya (TSS, CTL, zona) tidak dipahami dan progres tidak terlihat | Masalah B discovery § 1 |
| P3 | Tidak ada umpan balik setelah ride: apakah sesi benar, apa yang perlu diperbaiki | Permintaan eksplisit pemilik (insight tiap selesai ride) |
| P4 | Tidak tahu fueling: berapa minum/makan, kapan (per menit/km), makanan apa yang tersedia lokal, dan makan sebelum/sesudah ride | Permintaan eksplisit pemilik |
| P5 | Persiapan event (tapering, pacing, hari H) tanpa panduan | Masalah C discovery § 1 |
| P6 | Coach manusia mahal; app pelatihan yang ada berbayar, berbahasa Inggris, tidak bisa diajak bertanya "kenapa", dan tidak memakai konteks Indonesia (panas-lembap, kualitas udara, makanan lokal) | Discovery 2026-10 & riset kompetitor § 6 |
| P7 | Pemula sulit konsisten dan mudah berhenti | Dasar gamifikasi, discovery § 2 |
| P8 | Pemula yang bersemangat berisiko overtraining/cedera; sensor HR pergelangan sering tidak akurat di MTB | Discovery § 4.9, riset § 6 |

## 3. Tujuan produk & metrik

| Kode | Tujuan | Metrik | Target | Kapan diukur |
|---|---|---|---|---|
| G1 | Program jelas dan bisa dijalankan pemula | % sesi program berlabel Sesuai atau Sebagian | **≥70%** | Akhir masa uji R0 (8 minggu) |
| G2 | Coach berguna | % insight & jawaban chat yang diberi nilai 👍 dari semua yang dinilai | **≥80%** | Akhir masa uji R0 |
| G3 | Aman | Jumlah cedera/kelelahan berat akibat program (dinilai pemilik) **dan** jumlah saran coach yang melanggar BR keselamatan/program | **0 dan 0** | Sepanjang masa uji R0 |
| G4 | Progres nyata | CTL akhir minggu ke-8 dibanding CTL awal, dengan kenaikan mingguan tidak melebihi BR-PRG-03 | **CTL naik**, ramp patuh | Akhir masa uji R0 |
| G5 | Klub tetap aktif | % pengguna R1 yang selesai onboarding dan masih ≥1 ride tercatat per minggu pada minggu ke-4 | **≥60%** | 4 minggu setelah pengguna onboarding (R1) |

**Gerbang rilis.** R0 → R1 hanya jika G1–G4 tercapai setelah 8 minggu pemakaian. Jika belum, pemilik memperpanjang R0 dan memperbaiki (keputusan pemilik). Metrik R2 ditetapkan di revisi PRD R2.

## 4. Lingkup

### 4.1 Dalam lingkup

| Modul | R0 | R1 | R2 |
|---|---|---|---|
| ONB Onboarding & profil | Inti (FR-ONB-01…13, 16) | Bahasa EN, persetujuan privasi (FR-ONB-02, 14) | Izin wali <18 (FR-ONB-15) |
| DAT Data & sinkronisasi | Inti | Upload file, putus koneksi | — |
| DSB Hari ini & metrik | Semua | — | — |
| PRG Program adaptif | Semua | — | — |
| INS Insight pasca-ride | Semua | — | — |
| FUE Fueling | Level Standar | Level Terlatih | — |
| CHT Chat & memori | Inti | Kuota, pilihan nada | — |
| QLT Kualitas coach | Semua | — | — |
| GAM Gamifikasi | (hanya penyimpanan riwayat, FR-DAT-09) | Semua | — |
| EVT Persiapan event | — | Semua | — |
| SAF Keselamatan | Semua | — | Aturan remaja |
| WEA Cuaca & kualitas udara | Semua | — | Sumber komersial |
| NTF Notifikasi | Semua | — | — |
| ADM Akun, undangan, privasi | — | Semua | Pendaftaran, pembayaran |

### 4.2 Di luar lingkup

| Item | Alasan |
|---|---|
| Integrasi Strava | Strava API Policy §5.3 (1 Jun 2026) melarang data Strava dipakai aplikasi AI, termasuk dimasukkan ke context window |
| Mode tanpa intervals.icu | Harus membangun ulang perhitungan metrik sendiri |
| Grafik analisa lengkap di app | Ringkasan + link ke intervals.icu cukup; enhancement bila dibutuhkan |
| Nutrisi harian / hitung kalori / log makanan | Di luar cakupan; fokus fueling sekitar ride |
| Input makanan/minuman setelah ride | Diputuskan evaluasi fueling bersifat umum tanpa input |
| Timbang sebelum/sesudah ride (laju keringat) | Ditunda oleh pemilik |
| Indoor trainer / smart trainer | Tidak dipakai pengguna awal |
| Panduan suara / pemandu real-time saat ride | Pengguna memantau HR sendiri; penilaian setelah ride |
| Saran nilai alarm HR perangkat | Diputuskan tidak perlu; cukup rentang zona target |
| Menulis program ke kalender intervals.icu / mengirim ke jam | Diputuskan program hanya di app (izin OAuth lebih sedikit) |
| Koin / toko avatar | Butuh desain ekonomi + banyak aset |
| Tes kebugaran terpandu, kartu share WhatsApp, fitur sosial/leaderboard, app native, bot | Belum dibutuhkan |

### 4.3 Batasan

| Kode | Batasan |
|---|---|
| C1 | Semua data latihan & wellness hanya lewat **intervals.icu API** (API Terms berlaku 31 Des 2026: komersial & AI diizinkan, AI wajib diungkap di kebijakan privasi §10.4, multi-user wajib OAuth §3.1) |
| C2 | Webhook aktivitas hanya untuk app OAuth; webhook wellness tersedia di formulir OAuth (dicek 2026-12-22), belum dipakai; OAuth maks **100 request/pengguna/hari**, maks 500 pengguna sebelum menghubungi intervals.icu; 10 request/detik per IP |
| C3 | Riwayat & jenis data tergantung integrasi perangkat (Huawei: maks 1 tahun, tanpa HRV harian, HR ±5 detik) |
| C4 | Semua sesi harus dapat dijalankan **outdoor dengan panduan HR saja** |
| C5 | Biaya AI ditanggung pemilik → kuota chat (R1) |
| C6 | Platform: **web app PWA** (HP & desktop). Push di iPhone butuh iOS ≥16.4 + Add to Home Screen |
| C7 | Prakiraan BMKG: wajib atribusi, izin komersial belum jelas; Open-Meteo gratis hanya non-komersial |
| C8 | UU 27/2022 (PDP): data kesehatan & data anak = data spesifik |
| C9 | **Tidak terikat merek perangkat**: fitur dirumuskan per kemampuan/jenis sensor, bukan per model jam |

## 5. Pengguna & hak akses

### 5.1 Persona

| Persona | Rilis | Ringkasan |
|---|---|---|
| Pemilik — pemula | R0 | <1 tahun bersepeda; road, MTB/gravel, commute; tanpa power meter & indoor trainer; ingin program, paham data, insight, fueling |
| Teman pesepeda | R1 | Level & perangkat beragam (Garmin, Coros, Wahoo, Huawei, bike computer); diundang pemilik |
| Remaja + wali | R2 | <18 tahun, wajib izin wali; aturan latihan remaja berbeda |
| Pengguna publik | R2 | Pendaftaran bebas & berbayar (detail di revisi PRD R2) |

### 5.2 Peran

| Peran | Keterangan |
|---|---|
| Atlet | Pengguna app (termasuk pemilik) |
| Admin | Pemilik; juga Atlet; satu-satunya pembuat undangan (R1) |
| Wali | Orang tua/wali pengguna <18 (R2) |

### 5.3 Matriks hak akses

| Kemampuan | Atlet | Admin | Wali (R2) |
|---|---|---|---|
| Melihat & mengubah profil, jadwal, target, data, program, chat **milik sendiri** | ✅ | ✅ (milik sendiri) | — |
| Melihat data atlet lain | ❌ | ❌ | ❌ (kecuali anak yang diwakili — detail R2) |
| Membuat link undangan | ❌ | ✅ | ❌ |
| Menonaktifkan dan mengaktifkan lagi akun orang lain (FR-ADM-06) | ❌ | ✅ | ❌ |
| Melihat & menghapus memori coach milik sendiri | ✅ | ✅ | — |
| Menghapus akun & semua data milik sendiri | ✅ | ✅ | ✅ (untuk anak — detail R2) |
| Memberi izin untuk pengguna <18 | ❌ | ❌ | ✅ |
| Melihat ringkasan metrik sukses (FR-QLT-02) | Milik sendiri | Milik sendiri | — |

Catatan: Admin **tidak** dapat melihat data kesehatan atlet lain (data terpisah total, BR-ADM-02).

## 6. Alur sistem utama

### 6.1 Arsitektur logis (tingkat tinggi)

```
[Perangkat atlet: jam / bike computer, sensor HR pergelangan atau strap]
        │ sync bawaan platform (Huawei Health, Garmin Connect, Coros, Wahoo, …)
        ▼
[intervals.icu] ── metrik: CTL/ATL/TSB, beban ride, zona, wellness
        │ webhook ACTIVITY_* (OAuth)  /  polling (aktivitas ≥15 menit; wellness berkala)
        ▼
[Backend app]
   ├─ Sinkronisasi data (aktivitas, wellness, pengaturan zona)
   ├─ Mesin aturan (pagar program, kepatuhan, keselamatan, XP)   ← angka dapat dikonfigurasi
   ├─ Layanan AI (insight, penyusunan & penjelasan program, chat, memori) ↔ [LLM via 9Router — arsitektur § 3.4]
   ├─ Fueling (tabel gizi terkurasi + stok pengguna)
   ├─ Cuaca ↔ [BMKG prakiraan] + [Open-Meteo Air Quality]
   └─ Notifikasi (web push + kotak notifikasi di app)
        ▼
[PWA: HP & desktop]
```

Prinsip: **AI tidak pernah langsung mengubah program tanpa lolos mesin aturan** (BR-PRG-14).

### 6.2 Alur per skenario kunci

| Kode | Skenario | Langkah sistem |
|---|---|---|
| S1 | Ride baru | Webhook/polling → ambil aktivitas & streams → cocokkan ke sesi program hari itu (atau tandai ride bebas, BR-PRG-15) → hitung label kepatuhan (mesin aturan) → AI menyusun insight → simpan penilaian (FR-DAT-09) → evaluasi dampak ke program → push "Ulasan ride-mu siap" |
| S2 | Pagi | Ambil wellness → cek sinyal keselamatan → sesuaikan sesi hari itu bila perlu → ambil cuaca → kartu Hari ini → push pengingat sesi |
| S3 | Mingguan (Minggu 19.00 waktu lokal) | Ringkas minggu → AI menyusun program minggu depan di dalam pagar → mesin aturan memvalidasi → laporan + program → push |
| S4 | Chat dengan aksi | Pesan → AI menjawab dengan konteks data & memori → bila ada perubahan: kartu aksi → pengguna konfirmasi → mesin aturan memvalidasi → terapkan |
| S5 | Sinyal keselamatan | Deteksi level (BR-SAF-01…03) → sesuaikan program / kunci → notifikasi + penjelasan |

## 7. Kebutuhan fungsional (FR)

### 7.1 ONB — Onboarding & profil

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-ONB-01 | Akun & login. R0: akun pemilik. R1: akun dibuat lewat link undangan (FR-ADM-01) | Must | R0 |
| FR-ONB-02 | Bahasa antarmuka & coach: Indonesia (R0); pilihan Inggris di onboarding & Pengaturan (R1) | Must | R0/R1 |
| FR-ONB-03 | Wizard koneksi intervals.icu bergambar: buat akun intervals.icu → hubungkan platform perangkat → izinkan app (OAuth) → tombol "cek koneksi". **Tidak memblokir** onboarding; jika dilewati, pengingat muncul di kartu Hari ini sampai terhubung. R0 boleh memakai API key pribadi pemilik selama OAuth app belum disetujui (BR-DAT-01) | Must | R0 |
| FR-ONB-04 | Perangkat & jenis sensor HR (pergelangan / chest strap / armband); dapat diubah di Pengaturan. Nama perangkat dari data intervals.icu ditampilkan sebagai petunjuk | Must | R0 |
| FR-ONB-05 | Profil: usia, jenis kelamin, berat, tinggi, kota + kelurahan (untuk cuaca BMKG), sepeda yang dimiliki (road/MTB/gravel/harian), pola makan (vegetarian, halal saja, tanpa kafein), alergi umum, dan alergi atau pantangan lain yang diketik satu per satu. Sampai R2 usia <18 ditolak (BR-SAF-09); karena hanya tahun lahir yang disimpan, yang baru berusia 18 di tahun berjalan ikut ditolak | Must | R0 |
| FR-ONB-06 | Skrining kesehatan dengan **kuesioner sendiri** (BR-SAF-08) | Must | R0 |
| FR-ONB-07 | Target: 1 utama + 1 sekunder opsional, dari daftar: Naik performa, Bugar/kesehatan, Turun berat badan, Persiapan event (R1) | Must | R0 |
| FR-ONB-08 | Jadwal: per hari bisa/tidak + maksimal menit; hari ride panjang; jam biasa gowes berupa **jam pasti** dengan langkah 30 menit (mis. 05.30, 16.30); bila belum diisi dipakai 05.30 | Must | R0 |
| FR-ONB-09 | Titik awal: riwayat cukup → dari data; tidak cukup → minggu kalibrasi (FR-PRG-11, BR-PRG-16) | Must | R0 |
| FR-ONB-10 | Hasil onboarding: program minggu pertama + penjelasan "kenapa programmu begini" (+ avatar Tier 1 di R1) | Must | R0 |
| FR-ONB-11 | Onboarding dapat disimpan & dilanjutkan | Should | R0 |
| FR-ONB-12 | Semua data profil, jadwal, target, perangkat dapat diubah kapan saja di Pengaturan (BR-PRG-13) | Must | R0 |
| FR-ONB-13 | Panduan "Add to Home Screen" (iOS) dan permintaan izin notifikasi dari tap pengguna | Must | R0 |
| FR-ONB-14 | Kebijakan privasi + persetujuan eksplisit (data kesehatan, pemrosesan AI eksternal, transfer data) sebelum data diproses; diminta lagi bila kebijakannya berubah penting | Must | R1 |
| FR-ONB-15 | Alur izin wali untuk pengguna <18 | Must | R2 |
| FR-ONB-16 | Disclaimer medis di onboarding (app bukan layanan medis) | Must | R0 |

### 7.2 DAT — Data & sinkronisasi

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-DAT-01 | Menerima aktivitas baru via webhook OAuth; fallback polling (BR-DAT-01) | Must | R0 |
| FR-DAT-02 | Mengambil wellness (tidur, resting HR, berat, CTL/ATL) 2× sebelum jam gowes (−60 menit; ulang +2 jam bila belum masuk) + saat app dibuka (maks 1×/30 menit) | Must | R0 |
| FR-DAT-03 | Mengimpor riwayat awal saat koneksi pertama (sejauh tersedia di intervals.icu) | Must | R0 |
| FR-DAT-04 | Membaca CTL, ATL, TSB, beban ride, dan zona dari intervals.icu; menghitung Kesegaran % (BR-DAT-03) | Must | R0 |
| FR-DAT-05 | Mendeteksi data HR rusak (lonjakan tidak wajar / banyak terputus) per aktivitas. Ride dijeda yang detaknya lengkap tetapi jamnya bergeser tidak dihitung rusak (BR-INS-09) | Must | R0 |
| FR-DAT-06 | Coach mengusulkan perubahan zona HR beserta alasan; berlaku hanya setelah pengguna setuju, lalu **ditulis ke pengaturan zona intervals.icu** (OQ-01 selesai) | Must | R0 |
| FR-DAT-07 | Upload file FIT/GPX yang diteruskan ke intervals.icu; file yang sama (hash identik) tidak diunggah dua kali | Must | R1 |
| FR-DAT-08 | Putuskan koneksi intervals.icu | Must | R1 |
| FR-DAT-09 | Menyimpan riwayat program & penilaian kepatuhan per sesi **sejak R0** (syarat XP dihitung mundur, FR-GAM-06) | Must | R0 |
| FR-DAT-10 | Tombol **"Sinkronkan sekarang"**: mengambil aktivitas & wellness terbaru seketika (di luar jendela polling juga); maks 1× per 5 menit dan dihitung dalam batas request harian (BR-DAT-01) | Must | R0 |

### 7.3 DSB — Hari ini & metrik

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-DSB-01 | Kartu Hari ini: kondisi tubuh (tidur, resting HR, Kesegaran), sesi hari ini, ringkasan cuaca, status peringatan keselamatan | Must | R0 |
| FR-DSB-02 | Tren Kebugaran & Kesegaran ringkas, beban minggu ini, daftar ride | Must | R0 |
| FR-DSB-03 | Nama metrik awam (Glosarium) + tombol "?" berisi istilah teknis & penjelasan | Must | R0 |
| FR-DSB-04 | Link ke halaman terkait di intervals.icu untuk analisa detail | Must | R0 |
| FR-DSB-05 | Check-in pagi 1 tap opsional: segar / biasa / pegal / sakit; "sakit" membuka satu pertanyaan lanjutan opsional (BR-SAF-05) | Must | R0 |

### 7.4 PRG — Program adaptif

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-PRG-01 | Menyusun program mingguan secara hybrid: mesin aturan = pagar, AI memilih & menjelaskan sesi di dalam pagar. Disusun Minggu 19.00 waktu lokal (BR-NTF-01) | Must | R0 |
| FR-PRG-02 | Pustaka 6 jenis sesi (§ 8.3) | Must | R0 |
| FR-PRG-03 | Struktur fase: kalibrasi → fondasi → bangun; tanpa event: siklus 4 minggu (BR-PRG-04) | Must | R0 |
| FR-PRG-04 | Penjelasan "kenapa" untuk program mingguan dan tiap sesi | Must | R0 |
| FR-PRG-05 | Kartu "Sebelum ride": jenis sesi, durasi, rentang detak target (bpm), rencana fueling (FR-FUE-01), saran makan (FR-FUE-02), cuaca | Must | R0 |
| FR-PRG-06 | Geser sesi ke hari lain dalam minggu yang sama, dengan validasi BR-PRG-07 | Must | R0 |
| FR-PRG-07 | Minta coach "ganti sesi ini" (lewat tombol atau chat). Tombol memakai alasan: capek, waktu sempit, nyeri. AI memilih penggantinya, mesin aturan memvalidasi; nyeri dan AI yang gagal memakai mesin aturan saja | Must | R0 |
| FR-PRG-08 | Penyesuaian harian otomatis untuk: sesi terlewat (BR-PRG-05), ride bebas berat (BR-PRG-06), sinyal keselamatan (BR-SAF-01…03), cuaca (BR-WEA-01) — dengan pemberitahuan & penjelasan | Must | R0 |
| FR-PRG-09 | Mode jeda (sakit/cedera) dan melanjutkan program dengan beban diturunkan (BR-PRG-08) | Must | R0 |
| FR-PRG-10 | Ride bebas dihitung bebannya dan dapat memengaruhi program | Must | R0 |
| FR-PRG-11 | Minggu kalibrasi untuk pengguna tanpa riwayat cukup | Must | R0 |

### 7.5 INS — Insight pasca-ride

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-INS-01 | Ulasan otomatis tiap aktivitas sepeda baru + push "Ulasan ride-mu siap". Kalimatnya ditulis tangan dan dipilih mesin aturan dari data ride, riwayat, tidur, cuaca, rute, dan jadwal; tanpa AI | Must | R0 |
| FR-INS-02 | Kartu insight ringkas + detail (§ 8.4). Hasil selalu disertai alasannya; kalimat ulasan tidak berulang dalam delapan ulasan terakhir | Must | R0 |
| FR-INS-03 | Label kepatuhan untuk sesi program (BR-INS-01…06) | Must | R0 |
| FR-INS-04 | Rasa ride 1 tap opsional. Bila terasa berat di sesi santai atau ride bebas, satu pertanyaan 1 tap opsional "Yang bikin berat apa?" (tanjakan, ikut teman, lagi semangat, memang capek); jawabannya dipakai di ulasan ini dan ride berikutnya | Must | R0 |
| FR-INS-05 | Tombol "Tanya coach soal ride ini" → chat dengan konteks ride | Must | R0 |
| FR-INS-06 | Insight untuk ride bebas tanpa label kepatuhan | Must | R0 |
| FR-INS-07 | Penanda keterbatasan data di insight: HR rusak (BR-INS-06; grafik dengan celah dan waktu per zona tetap tampil, dengan satu catatan menurut sebabnya: menit yang tidak terbaca, atau lonjakan tidak wajar), sensor pergelangan di MTB/gravel (BR-INS-05), file tanpa HR (EC-DAT-03) | Must | R0 |
| FR-INS-08 | Daftar sepeda (nama, jenis, bobot opsional) di Pengaturan; sepeda tiap ride terpilih otomatis menurut jenis ride dan pilihan terakhir, bisa diganti di ulasan. Bobot disebut hanya bila rutenya menanjak | Should | R1 |

### 7.6 FUE — Fueling

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-FUE-01 | Rencana fueling selama ride per **menit dan km** (km dari kecepatan rata-rata pengguna), dibuat mudah diingat, memakai Stok fueling saya | Must | R0 |
| FR-FUE-02 | Saran makan sebelum ride sesuai jam gowes | Must | R0 |
| FR-FUE-03 | Evaluasi fueling umum (dari durasi, intensitas, cuaca; tanpa input) + saran makan recovery | Must | R0 |
| FR-FUE-04 | Tabel gizi terkurasi: makanan lokal + produk olahraga (isi: [daftar fueling](fuel-items.md)) | Must | R0 |
| FR-FUE-05 | Stok fueling saya: pilih dari daftar terkurasi, tambah item sendiri (nama + gram karbo dari label), ganti rekomendasi dengan item sejenis berkarbo setara | Must | R0 |
| FR-FUE-06 | Level fueling Standar (R0); level Terlatih diusulkan coach & disetujui pengguna (R1) | Must | R0/R1 |
| FR-FUE-07 | Penyesuaian cairan & elektrolit saat panas | Must | R0 |
| FR-FUE-08 | Menghormati alergi, vegetarian, pantangan di semua saran makanan | Must | R0 |
| FR-FUE-09 | Kondisi medis dari skrining → hanya saran umum + rujukan dokter/ahli gizi | Must | R0 |

### 7.7 CHT — Chat & memori coach

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-CHT-01 | Chat bebas dalam cakupan topik (BR-CHT-01) | Must | R0 |
| FR-CHT-02 | Jawaban berbasis data pengguna: aktivitas, metrik, program, memori, cuaca, stok fueling | Must | R0 |
| FR-CHT-03 | Kartu aksi + tombol konfirmasi untuk: geser sesi, ganti sesi, mode jeda, lapor nyeri/cedera, tambah event (R1) | Must | R0 |
| FR-CHT-04 | Memori coach disimpan otomatis (kategori BR-CHT-05) | Must | R0 |
| FR-CHT-05 | Halaman "Yang coach ingat tentang kamu": lihat, koreksi, hapus. Koreksi yang berisi gejala darurat ditolak dengan arahan 112/119 (BR-SAF-03) | Must | R0 |
| FR-CHT-06 | Kuota chat harian + penghitung sisa terlihat (BR-CHT-03) | Must | R1 |
| FR-CHT-07 | Menolak topik di luar cakupan dengan sopan dan mengarahkan kembali | Must | R0 |
| FR-CHT-08 | Pilihan nada coach: Santai-suportif (default, R0) / Formal / Tegas (R1), untuk obrolan dan penjelasan program. Ulasan ride memakai satu nada | Must | R0/R1 |

### 7.8 QLT — Kualitas coach

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-QLT-01 | Tombol 👍/👎 pada setiap insight dan jawaban chat; 👎 dapat diberi alasan: tidak akurat / tidak relevan / tidak aman / lainnya (+ teks opsional) | Must | R0 |
| FR-QLT-02 | Ringkasan metrik sukses untuk pengguna sendiri: % kepatuhan, % 👍, CTL awal vs sekarang & ramp mingguan (untuk mengukur G1–G4) | Should | R0 |

### 7.9 GAM — Gamifikasi (R1)

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-GAM-01 | XP sesuai tabel BR-GAM-01 | Must | R1 |
| FR-GAM-02 | Avatar 6 tier, pilihan gender (2 versi × 6 = 12 gambar), naik otomatis dari XP | Must | R1 |
| FR-GAM-03 | 3 misi mingguan (2 dari program + 1 bonus), reset Senin 00.00 waktu lokal | Must | R1 |
| FR-GAM-04 | Lencana pencapaian (mis. 50 km pertama, tanjakan pertama, 4 minggu konsisten, event selesai) | Must | R1 |
| FR-GAM-05 | Bukti progres: rapor bulanan + saat naik tier (BR-GAM-08/09) | Must | R1 |
| FR-GAM-06 | Saat R1 aktif, XP & tier dihitung mundur dari riwayat sejak R0 (FR-DAT-09) | Must | R1 |

### 7.10 EVT — Persiapan event (R1)

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-EVT-01 | Tambah event: nama, tanggal, jenis (gran fondo / fun ride / lomba road / MTB / touring), jarak, elevasi, GPX rute opsional | Must | R1 |
| FR-EVT-02 | Cek kesiapan + peringatan & 3 opsi bila tidak realistis (BR-EVT-04) | Must | R1 |
| FR-EVT-03 | Satu event utama; event lain = event latihan (BR-EVT-01/02) | Must | R1 |
| FR-EVT-04 | Fase puncak & taper menuju event utama (BR-EVT-03) | Must | R1 |
| FR-EVT-05 | Kartu "Rencana hari H" tersedia H-3: pacing HR, fueling per km, makan H-1 & pagi hari H, checklist, cuaca | Must | R1 |
| FR-EVT-06 | Setelah event: analisa event + minggu pemulihan + lencana event | Must | R1 |
| FR-EVT-07 | Carb loading mengikuti level fueling (BR-EVT-06) | Must | R1 |
| FR-EVT-08 | Dari GPX: profil tanjakan per segmen & lokasi water station dari waypoint; bila tidak ada, pengguna isi km water station manual | Should | R1 |

### 7.11 SAF — Keselamatan

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-SAF-01 | Deteksi harian 4 sinyal kelelahan (BR-SAF-01) | Must | R0 |
| FR-SAF-02 | Tiga level peringatan dan tindakannya (BR-SAF-01…03) | Must | R0 |
| FR-SAF-03 | Bendera merah: hentikan latihan, tampilkan 112 & 119, kunci program sampai konfirmasi izin dokter | Must | R0 |
| FR-SAF-04 | Penanganan keluhan nyeri/cedera lewat tanya-jawab (BR-SAF-06) | Must | R0 |
| FR-SAF-05 | Disclaimer pada setiap jawaban yang menyentuh kesehatan | Must | R0 |
| FR-SAF-06 | Aturan sakit flu/demam (BR-SAF-05) | Must | R0 |
| FR-SAF-07 | Opsi "tetap jalankan sesi asli" untuk peringatan Kuning & Oranye (BR-SAF-04) | Must | R0 |

### 7.12 WEA — Cuaca & kualitas udara

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-WEA-01 | Prakiraan BMKG per kelurahan untuk rentang jam gowes: suhu, kelembapan, heat index (dihitung dari suhu & kelembapan), hujan & petir (dari keterangan cuaca; BMKG tidak memberi peluang %), angin | Must | R0 |
| FR-WEA-02 | Kualitas udara (US AQI) dari Open-Meteo, berlabel "perkiraan" | Must | R0 |
| FR-WEA-03 | Respon cuaca berupa usulan + tombol konfirmasi (BR-WEA-01/02) | Must | R0 |
| FR-WEA-04 | Cek & notifikasi cuaca malam sebelumnya + pagi (template tanpa AI) | Must | R0 |
| FR-WEA-05 | Atribusi BMKG di setiap tampilan prakiraan | Must | R0 |

### 7.13 NTF — Notifikasi

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-NTF-01 | Web push untuk: ulasan ride siap, pengingat sesi pagi, cuaca malam & pagi, laporan mingguan, peringatan keselamatan, pengingat tidak aktif (BR-NTF-02) | Must | R0 |
| FR-NTF-02 | Kotak notifikasi di dalam app sebagai cadangan (push tidak dijamin terkirim) | Must | R0 |

### 7.14 ADM — Akun, undangan, privasi (R1)

| ID | Deskripsi | Prioritas | Rilis |
|---|---|---|---|
| FR-ADM-01 | Admin membuat link undangan, tanpa batas jumlah pengguna | Must | R1 |
| FR-ADM-02 | Data setiap pengguna terpisah total | Must | R1 |
| FR-ADM-03 | Hapus akun & semua data (BR-ADM-03) | Must | R1 |
| FR-ADM-04 | Retensi data otomatis (BR-ADM-04) | Must | R1 |
| FR-ADM-05 | Pendaftaran bebas & pembayaran | — | R2 (didetailkan di revisi PRD R2) |
| FR-ADM-06 | Admin menonaktifkan dan mengaktifkan lagi akun pengguna (BR-ADM-05) | Must | R1 |

## 8. Spesifikasi fitur detail

### 8.1 Onboarding (urutan layar)

| # | Layar | FR |
|---|---|---|
| 1 | Akun (undangan di R1) + bahasa | FR-ONB-01, 02 |
| 2 | Koneksi intervals.icu (bisa dilewati) | FR-ONB-03 |
| 2b | Perangkat & sensor HR | FR-ONB-04 |
| 3 | Profil + pantangan makanan | FR-ONB-05 |
| 4 | Skrining kesehatan + disclaimer | FR-ONB-06, 16 |
| 5 | Target | FR-ONB-07 |
| 6 | Jadwal | FR-ONB-08 |
| 7 | Titik awal | FR-ONB-09 |
| 8 | Hasil: program minggu pertama + penjelasan | FR-ONB-10 |
| 9 | Add to Home Screen + izin notifikasi | FR-ONB-13 |

Target waktu onboarding ±5 menit (NFR-USA-01). Persetujuan privasi (FR-ONB-14, R1) ditampilkan sebelum layar 2.

### 8.2 Mesin aturan program (pagar)

Program yang disusun AI **wajib** lolos semua aturan berikut sebelum disimpan atau ditampilkan; jika gagal, sistem meminta AI menyusun ulang atau memakai fallback aturan (detail mekanisme → arsitektur):

BR-PRG-01 (intensitas), BR-PRG-02 (tidak ada 2 sesi berat berurutan), BR-PRG-03 (ramp), BR-PRG-04 (siklus & pemulihan), BR-PRG-09 (jadwal & durasi), BR-PRG-10 (hari ride panjang), BR-PRG-12 (kunci), BR-SAF-01…03 (sinyal), BR-WEA-01 (cuaca), BR-EVT-03 (taper, R1).

### 8.3 Pustaka sesi

| Sesi | Isi | Kategori | Kapan muncul |
|---|---|---|---|
| Istirahat | Tidak gowes / jalan santai | — | Tiap minggu |
| Pemulihan | 30–45 menit Zona 1 | Santai | Setelah hari berat |
| Endurance | 45–90 menit Zona 2 | Santai | Inti program |
| Ride panjang | Zona 2, durasi naik bertahap | Santai | Hari ride panjang pilihan pengguna |
| Tempo | Blok Zona 3 (mis. 2×10 menit) | Berat | Mulai minggu ke-3 (BR-PRG-01) |
| Interval sederhana / tanjakan | Blok Zona 4 pendek | Berat | Fase bangun |

Durasi tiap sesi dibatasi maksimal menit hari itu (BR-PRG-09). Sesi berat terdiri dari pemanasan, blok inti, dan pendinginan.

### 8.4 Kartu insight pasca-ride

| # | Bagian | Tampil di | Isi |
|---|---|---|---|
| 1 | Penilaian | Ringkas | Label + satu baris alasan per syarat (waktu, berat ride); batasnya ditulis bila belum tercapai. Tanpa HR: "Waktunya sesuai" |
| 2 | Yang bagus | Ringkas | Pujian spesifik dari data |
| 3 | Satu saran | Ringkas | Tepat **satu** poin, judulnya menurut BR-INS-07 |
| 4 | Data bahasa awam | Ringkas | Grafik detak dengan bagian terlama di atas zona santai, angka ride, waktu per zona (rentang bpm, menit, persen dari waktu yang detaknya terekam, dan rasanya di badan), sepeda |
| 4b | Penjelasan | Detail | Kenapa hasilnya begini, jalannya ride per seperempat, saran sebelumnya dan hasilnya, dibanding kebiasaan (minimal 3 ride terjadwal), kondisi saat ride, minggu ini |
| 5 | Fueling & recovery | Detail | FR-FUE-03 |
| 6 | Dampak ke program | Ringkas | Perubahan sesi berikutnya bila ada |
| 7 | XP | Ringkas (R1) | XP yang didapat |

Plus: penanda keterbatasan data (FR-INS-07), tombol rasa ride (FR-INS-04), 👍/👎 (FR-QLT-01), "Tanya coach soal ride ini" (FR-INS-05). Ride bebas: bagian 1 diganti "Ride bebas — beban dihitung".

### 8.5 Rencana fueling

1. Tentukan level fueling (BR-FUE-01/02) dan durasi rencana sesi.
2. Hitung target karbo per jam dan total.
3. Minuman berkarbo dihitung lebih dulu: diteguk sepanjang jalan (BR-FUE-08). Sisa karbonya diisi makanan dan gel.
4. Ubah ke item dari Stok fueling saya (atau daftar terkurasi bila stok kosong) dengan gram karbo dari tabel/label (BR-FUE-03).
5. Jadwalkan makanan dan gel per menit, lalu konversi ke km dengan kecepatan rata-rata pengguna pada jenis sesi serupa.
6. Tambahkan saran cairan (BR-FUE-04) dan elektrolit saat panas (BR-FUE-07).
7. Tulis dalam kalimat mudah diingat (mis. "minum tiap 15 menit, 1 pisang di menit ke-45 / ±km 18").

### 8.6 Level keselamatan

Lihat BR-SAF-01…03. Tampilan: warna **+ ikon + teks label** (Perhatian / Istirahat / Bendera merah), tidak hanya warna (NFR-ACC-02).

### 8.7 Respon cuaca

Lihat BR-WEA-01/02. Semua respon berupa kartu usulan dengan tombol "Setuju" / "Tetap sesuai rencana".

### 8.8 Gamifikasi (R1)

- XP: BR-GAM-01…03, 06, 07. Tier: BR-GAM-04/05. Misi: FR-GAM-03, BR-GAM-07. Bukti progres: BR-GAM-08/09.
- Kartu bukti progres: tren kebugaran, tren resting HR, ride terjauh, total km, minggu konsisten, berat badan (bila target turun berat), "kecepatan di HR yang sama" (berlabel perkiraan).

### 8.9 Persiapan event (R1)

Tambah event → cek kesiapan (BR-EVT-04) → program fondasi/bangun/puncak/taper → H-3 kartu Rencana hari H → hari H → analisa + pemulihan + lencana.

### 8.10 Memori coach

Kategori: cedera/keluhan, preferensi latihan, batasan jadwal, event, sepeda & perangkat, ringkasan obrolan penting. Tiap item memori: isi, kategori, tanggal dibuat, sumber (chat/insight). Pengguna dapat mengoreksi atau menghapus item; item yang dihapus tidak dipakai lagi oleh coach.

## 9. Aturan bisnis (BR)

### 9.1 PRG — Program

| ID | Aturan |
|---|---|
| BR-PRG-01 | Mayoritas sesi Zona 2. Selama minggu kalibrasi dan 2 minggu pertama fondasi: **0 sesi berat**. Mulai minggu ke-3 program (setelah kalibrasi + 2 minggu fondasi): **maks 1 sesi berat/minggu**. Fase bangun: **maks 2 sesi berat/minggu** |
| BR-PRG-02 | Tidak boleh ada 2 sesi berat di hari berurutan |
| BR-PRG-03 | Kenaikan Kebugaran (CTL) yang direncanakan **maks 4 poin/minggu** — angka awal (T3), rentang riset 3–4 untuk pemula |
| BR-PRG-04 | Tanpa event: siklus 4 minggu = 3 minggu beban naik + 1 minggu pemulihan dengan beban **60%** dari minggu sebelumnya (angka awal T3; OQ-03 selesai) **tanpa sesi berat** (keputusan pemilik 2026-12-22). Minggu pemulihan = minggu ke-4 siklus, bukan fase tersendiri. Review progres tiap akhir siklus; penekanan disesuaikan target utama |
| BR-PRG-05 | Sesi terlewat **tidak digandakan**. Sesi berat yang terlewat digeser ke slot tersisa minggu itu bila tidak melanggar BR-PRG-02/09; jika tidak ada slot, dilewati. Sesi santai yang terlewat dilewati |
| BR-PRG-06 | Ride bebas dianggap **berat** bila beban ride ≥ beban sesi berat terencana terkecil minggu itu — definisi awal (T3). Ride bebas berat → sesi berat berikutnya diganti sesi santai |
| BR-PRG-07 | Pengguna hanya dapat **menggeser sesi ke hari lain dalam minggu yang sama** atau meminta coach mengganti sesi. Geser ditolak bila melanggar BR-PRG-02, dengan alasan yang ditampilkan. Jadwal (BR-PRG-09) tidak menahan geser: hari yang dipilih pengguna sendiri dianggap bisa. Pengguna **tidak** dapat mengubah durasi/zona sesi secara bebas |
| BR-PRG-08 | Mode jeda menghentikan semua sesi. Saat dilanjutkan, beban minggu pertama = beban minggu terakhir sebelum jeda × **80%** (jeda ≤7 hari), **60%** (8–14 hari), atau **50%** (>14 hari), lalu naik normal mengikuti BR-PRG-03. Bila sisa minggu saat lanjut kurang dari 4 hari, minggu penuh berikutnya ikut diringankan. Jeda yang berulang sebelum satu minggu latihan utuh dihitung sebagai satu jeda. Persentasenya angka awal (T3); batas 4 hari tetap; OQ-04 selesai |
| BR-PRG-09 | Saat program disusun, sesi tidak dijadwalkan di hari "tidak bisa" dan durasinya ≤ maksimal menit hari itu. Tidak berlaku untuk geser dan ganti sesi oleh pengguna (BR-PRG-07) |
| BR-PRG-10 | Ride panjang dijadwalkan di hari ride panjang pilihan pengguna |
| BR-PRG-11 | Fondasi **4 minggu** lalu bangun **4 minggu** (masing-masing satu siklus BR-PRG-04), kemudian siklus bangun berulang dengan review tiap akhir siklus. Angka awal (T3); OQ-05 selesai |
| BR-PRG-12 | Program terkunci (tidak ada sesi ditampilkan sebagai tugas) bila skrining berisiko (BR-SAF-08) atau bendera merah (BR-SAF-03) sampai konfirmasi izin dokter. Chat tetap dapat dipakai |
| BR-PRG-13 | Perubahan profil/jadwal/target berlaku mulai program minggu berikutnya; perubahan yang menyangkut keselamatan (sakit, cedera) berlaku segera |
| BR-PRG-14 | Setiap perubahan program dari AI (penyusunan, ganti sesi, aksi chat) wajib divalidasi mesin aturan sebelum diterapkan |
| BR-PRG-15 | Label menjawab "latihan hari ini sesuai rencana?", jadi **semua** aktivitas sepeda pada tanggal sesi (waktu lokal) dicocokkan ke sesi itu dan dijumlahkan menjadi satu label; tiap ride tetap diulas sendiri. Jeda antar ride tidak mengubah label, hanya isi ulasan. Label dihitung ulang setiap kali ride masuk, berubah, atau dihapus. Selama harinya belum lewat dan durasinya belum terpenuhi, ditampilkan "x dari y menit sejauh ini", bukan label. Ride yang masuk setelah minggu programnya lewat menjadi ride bebas (EC-DAT-05) |
| BR-PRG-16 | Minggu kalibrasi berlaku bila riwayat aktivitas sepeda < 4 minggu — definisi awal (T3). Lama **1 minggu**, atau **2 minggu** bila tidak ada riwayat aktivitas sepeda sama sekali (angka awal T3); hanya sesi santai; zona sementara dari usia (HR maks = 208 − 0,7 × usia; batas atas Zona 1–5 = 60/70/80/90/100%, angka awal T3, ditandai "perkiraan dari usia") sampai intervals.icu punya zona. Program pertama dimulai dari hari onboarding selesai sampai Minggu minggu itu |
| BR-PRG-17 | Target utama/sekunder **Turun berat badan**: program menekankan volume Zona 2 yang konsisten; tren berat badan tampil di bukti progres; coach memberi saran umum pola makan **tanpa hitung kalori** dan **tidak menyarankan ride dalam kondisi sangat lapar** (sumber: discovery § 6 Keputusan penutup) |

### 9.2 INS — Insight & kepatuhan

| ID | Aturan |
|---|---|
| BR-INS-01 | Penilaian hanya memakai **waktu bergerak**: angka intervals.icu, atau hasil koreksi BR-INS-09 |
| BR-INS-02 | **Sesuai** = durasi ≥80% rencana **dan** ≥70% waktu bergerak di zona target (sesi santai: di zona target atau di bawahnya). **Sebagian** = tepat satu syarat terpenuhi. **Belum sesuai** = tidak ada syarat terpenuhi. Untuk sesi berat, syarat 70% dihitung pada **waktu blok inti** (di zona target atau di atasnya); pemanasan & pendinginan **tidak memengaruhi label** (coach boleh mengomentarinya). Angka awal (T3) |
| BR-INS-03 | Toleransi lonjakan: lonjakan di atas zona target yang berlangsung **<2 menit** tidak dihitung pelanggaran, **selama total lonjakan tersebut ≤15% waktu bergerak**; bila melebihi, semua lonjakan dihitung. Coach tetap menyebutnya + tips. Angka awal (T3) |
| BR-INS-04 | Panas: bila heat index saat ride ≥32°C, waktu di atas zona target pada sesi santai **tidak** dihitung pelanggaran jika rasa ride "ringan" atau "pas"; bila rasa ride tidak diisi, berlaku BR-INS-03 biasa. Coach menjelaskan efek panas pada HR. Penjabaran awal (T3) |
| BR-INS-05 | Ride MTB/gravel dengan sensor pergelangan: label ditentukan dari durasi (≥80% rencana) **dan** rasa ride yang sesuai jenis sesi (santai: ringan/pas; berat: berat/sangat berat). Tanpa rasa ride: maksimal **Sebagian** bila durasi terpenuhi. HR hanya pendukung dan tidak dipakai untuk mengubah zona. Penjabaran awal (T3) |
| BR-INS-06 | Data HR rusak atau tidak ada: label dari durasi saja (durasi ≥80% → Sesuai; <80% → Belum sesuai). Bila sekaligus ride MTB/gravel dengan sensor pergelangan, yang berlaku BR-INS-05; coach memberi tahu data kurang akurat; bagian rusak tidak dipakai untuk mengubah zona. HR rusak: grafik dan waktu per zona dari bagian yang terekam tetap ditampilkan dan diceritakan coach, tanpa menilai zona, tanpa "% di zona target", dan tanpa menyimpulkan bagian yang hilang. Kelengkapan detak dinilai setelah koreksi BR-INS-09 |
| BR-INS-07 | Tepat satu saran per insight. Judulnya "Satu hal yang diperbaiki"; bila hasilnya Sesuai atau ride bebas, "Untuk ride berikutnya" |
| BR-INS-08 | Ride bebas tidak diberi label kepatuhan |
| BR-INS-09 | Ride dijeda dengan dua jam berbeda: kecepatan tercatat rapat seolah tanpa jeda, detak tetap di jam sebenarnya, sehingga waktu gerak intervals.icu kelebihan. Dikoreksi hanya bila **semua** terpenuhi: ada jeda; bagian "hanya kecepatan" dan "hanya detak" sama-sama ≥5% waktu gerak dan selisihnya ≤30%; waktu gerak intervals.icu tidak cocok dengan jarak ÷ kecepatan rata-rata (selisih >5%), sedangkan waktu berkecepatan cocok. Setelah dikoreksi: waktu gerak = waktu berkecepatan; zona dari semua detak, masing-masing sekali; detak yang masih kurang tetap dinilai BR-INS-06. Tanpa detak sama sekali, "hanya detak" diganti titik kosong setelah kecepatan terakhir. Merek jam tidak diperiksa. Ulasan tidak menyebut tanjakan atau kecepatan sebagai sebab detak naik di ride itu. Angka awal (T3) |

### 9.3 FUE — Fueling

| ID | Aturan |
|---|---|
| BR-FUE-01 | Level **Standar** (default): ride <60 menit → cukup minum; 60–120 menit → ±30 g karbo/jam; >120 menit → maks 60 g/jam |
| BR-FUE-02 | Level **Terlatih** (R1): ride >150 menit → maks ±90 g/jam dengan campuran glukosa:fruktosa. Dibuka bila CTL ≥ ambang **dan** sudah ≥N ride >150 menit (ambang & N: angka awal sementara yang konservatif, T3; ditinjau dengan data R0). Kenaikan level = usulan coach + persetujuan pengguna |
| BR-FUE-03 | Nilai gizi **hanya** dari tabel terkurasi atau item yang diisi pengguna dari label. AI **dilarang** menyebut angka gizi lain |
| BR-FUE-04 | Saran cairan: beberapa teguk tiap 15–20 menit, dengan kisaran 400–800 ml/jam yang disebut sebagai **perkiraan** (titik awal ACSM 2007 untuk pelari maraton), ikuti rasa haus dan jangan dipaksa; prinsip kehilangan berat akibat keringat ≤2%. Nilai: `fue.fluid_table` (T3) |
| BR-FUE-05 | Saran makanan tidak boleh memuat item yang bertentangan dengan alergi/vegetarian/pantangan pengguna. Tiap pantangan harus terbukti sesuai untuk item itu; yang tidak diketahui dianggap tidak aman dan disembunyikan beserta alasannya. Pengguna boleh menampilkan item setelah memastikan membaca bahannya, hanya untuk pantangan yang dimilikinya saat itu; item terkurasi yang jelas memuat alergen atau isiannya tidak bisa ditampilkan. Isian bebas hanya dicocokkan dengan nama bahan, dan layar mengatakannya. Pengguna juga boleh menyembunyikan item apa pun |
| BR-FUE-06 | Pengguna dengan kondisi medis dari skrining (mis. diabetes) hanya menerima saran umum + rujukan dokter/ahli gizi; tanpa angka karbo dan ml |
| BR-FUE-08 | Minuman berkarbo **tidak pernah** dijadwalkan habis di satu menit: satu porsi (botol/saset) diteguk selama minimal 60 menit, lebih lama bila karbonya melewati jatah per jam. Layar menyebut jeda dan takaran tiap minum: ¼ porsi tiap 15–30 menit, atau ⅛ porsi bila satu porsi harus bertahan lebih dari 120 menit. Karbonya mengurangi jatah makanan di jam yang sama (BR-FUE-01/02). Satu jenis minuman per rencana, selalu ikut bila ada di stok. Takaran di layar memakai ukuran nyata ("½ saset"); kata "porsi" hanya dipakai bersama ukurannya, bila ukurannya tidak bisa dihitung atau di obrolan |
| BR-FUE-09 | Air putih **selalu** ada di daftar "Bawa" untuk semua sesi, tanpa perlu ada di stok. Minuman berkarbo diselingi air putih, tidak menggantikannya: 2–3 teguk tiap 30 menit bila ada minuman berkarbo, beberapa teguk tiap 15–20 menit bila tidak (BR-FUE-04). Kondisi medis: tanpa jumlah, ikuti dokter (BR-FUE-06) |
| BR-FUE-07 | Heat index ≥32°C → minum lebih sering, dekati batas atas kisaran, dan pakai minuman elektrolit |

### 9.4 CHT — Chat

| ID | Aturan |
|---|---|
| BR-CHT-01 | Cakupan: sepeda, latihan, nutrisi olahraga, recovery. Makanan dan minuman di sekitar ride termasuk cakupan, juga produk di luar daftar terkurasi: coach memberi saran umum tanpa memastikan kandungannya. Yang bertentangan dengan pantangan tidak dibolehkan (BR-FUE-05), dan kondisi medis diarahkan ke dokter (BR-FUE-06); keduanya dari kode, bukan dari AI. Di luar itu ditolak sopan. Pertanyaan medis serius → BR-SAF-06/03 |
| BR-CHT-02 | Perubahan program dari chat hanya lewat kartu aksi yang dikonfirmasi pengguna, dan tunduk BR-PRG-14 |
| BR-CHT-03 | Kuota chat harian per pengguna **20 pesan** (R1, angka awal T3; OQ-10 selesai); reset 00.00 waktu lokal. Insight pasca-ride dan laporan mingguan tidak memakai kuota |
| BR-CHT-04 | Coach tidak pernah mendiagnosis kondisi medis |
| BR-CHT-05 | Memori disimpan otomatis untuk kategori § 8.10; item yang dihapus pengguna tidak boleh dipakai lagi. Setelah item dihapus atau dikoreksi, obrolan sebelum itu tidak lagi dikirim ke AI, tetapi tetap terlihat oleh pengguna |
| BR-CHT-06 | Nada coach mengubah gaya bahasa saja; isi saran untuk input yang sama harus setara di semua nada |

### 9.5 GAM — Gamifikasi (R1)

| ID | Aturan |
|---|---|
| BR-GAM-01 | XP: sesi Sesuai 100; Sebagian 60; Belum sesuai 30; hari istirahat dijalani 30; ride bebas 20; check-in pagi 10; semua sesi minggu itu selesai +150; misi selesai +75/misi; lencana +50. Angka awal (T3), proporsi disetujui |
| BR-GAM-02 | XP ride bebas maks 1 per hari |
| BR-GAM-03 | XP hari istirahat hanya bila tidak ada ride berat (BR-PRG-06) di hari itu |
| BR-GAM-04 | Tier tidak pernah turun |
| BR-GAM-05 | Tempo: pengguna konsisten mencapai tier 2 dalam ±2 minggu dan tier 6 "Atlet" dalam ±12 bulan; ambang XP per tier: angka awal sementara (T3), ditinjau dengan data R0 |
| BR-GAM-06 | XP sesi program hanya diberikan bila data terhubung (aktivitas tersedia untuk dinilai) |
| BR-GAM-07 | Misi bonus harus divalidasi mesin aturan (tidak boleh mendorong pelanggaran BR-PRG) |
| BR-GAM-08 | Kartu bukti progres hanya muncul bila data cukup (min. 4 minggu data untuk metrik tersebut); jika tidak, coach tidak membuat klaim progres |
| BR-GAM-09 | "Kecepatan di HR yang sama" selalu berlabel perkiraan (angin & medan berpengaruh) |

### 9.6 EVT — Event (R1)

| ID | Aturan |
|---|---|
| BR-EVT-01 | Maks 1 event utama aktif; event utama mendapat fase puncak + taper penuh |
| BR-EVT-02 | Event lain = event latihan: taper mini 1–2 hari, dihitung sebagai ride berat |
| BR-EVT-03 | Taper: volume turun 41–60%, intensitas & frekuensi tetap. Lama 7 hari (pemula) s.d. 14 hari (terlatih), menurut CTL (pemetaan: angka awal sementara, T3; ditinjau dengan data R0) |
| BR-EVT-04 | Target event **tidak realistis** bila persiapan yang dibutuhkan memerlukan ramp melebihi BR-PRG-03. Coach memperingatkan + 3 opsi: jarak lebih pendek / event dengan tanggal lebih jauh / lanjut dengan rencana "finish dengan aman". Pengguna memutuskan; BR-PRG-03 tetap berlaku |
| BR-EVT-05 | Kartu Rencana hari H tersedia mulai H-3 |
| BR-EVT-06 | Carb loading: level Standar → tambah porsi karbo moderat H-1 untuk event >2 jam; level Terlatih → carb loading sesuai pedoman. Angka dari tabel terkurasi |

### 9.7 SAF — Keselamatan

| ID | Aturan |
|---|---|
| BR-SAF-01 | 🟡 **Perhatian** bila tepat **satu** sinyal: (a) Kesegaran % < −30%; (b) resting HR ≥5 bpm di atas rata-rata 30 hari selama 2 hari berturut; (c) tidur <6 jam 2 malam berturut; (d) rasa ride "sangat berat" pada sesi santai. Tindakan: sesi hari itu turun satu tingkat + penjelasan (sesi berat → Endurance santai berdurasi sama; sesi santai → ±70% durasi; Pemulihan tidak diubah). Selama peringatan (🟡/🟠) belum diabaikan, sesi lain tidak bisa digeser ke hari itu. Sinyal (b) butuh minimal 14 hari data dalam 30 hari; sinyal yang datanya kurang tidak dinilai dan disebut di Hari ini. Angka awal (T3) |
| BR-SAF-02 | 🟠 **Istirahat** bila ≥2 sinyal sekaligus, **atau** 1 sinyal bertahan ≥3 hari, **atau** check-in "sakit" (kecuali pengguna menjawab "pilek saja", BR-SAF-05). Tindakan: sesi diganti istirahat/pemulihan; bila berlanjut >7 hari → sarankan periksa dokter |
| BR-SAF-03 | 🔴 **Bendera merah** bila pengguna melaporkan (chat atau tap) nyeri dada, pingsan/hampir pingsan, jantung berdebar tidak teratur, atau sesak tidak sebanding usaha. Tindakan: hentikan latihan, tampilkan **112** (darurat terpadu) & **119** (gawat darurat medis), kunci program (BR-PRG-12). Pesan chat diperiksa daftar istilah `saf.red_flag_terms` sebelum AI: yang jelas langsung mengunci; yang dinegasikan atau tidak jelas ("nggak nyeri dada", "kliyengan") ditahan dan ditanyakan "Kamu sedang atau baru saja merasakan ini?" tanpa AI, "Ya" mengunci, "Tidak" meneruskan ke coach |
| BR-SAF-04 | Kuning & Oranye boleh diabaikan ("tetap jalankan sesi asli"); coach mencatat & mengingatkan; XP normal. Merah tidak dapat diabaikan |
| BR-SAF-05 | Sakit: demam, nyeri badan, atau gejala dada → tidak latihan sampai ±24–48 jam bebas gejala, lalu mulai ringan sampai satu ride selesai, paling lama 7 hari (T3); gejala ringan di atas leher (pilek) → hanya sesi santai. Setelah tap "sakit", app bertanya sekali: "Demam, nyeri badan, atau batuk dada" atau "Pilek saja"; tidak dijawab = dianggap yang pertama. Heuristik coaching, bukan aturan medis |
| BR-SAF-06 | Keluhan nyeri/cedera: coach menanyakan letak, tajam vs pegal, lama → modifikasi sesi atau mode jeda. Nyeri tajam, bengkak, atau >7 hari → sarankan dokter/fisioterapis |
| BR-SAF-07 | Disclaimer medis di onboarding dan pada setiap jawaban yang menyentuh kesehatan; app tidak diposisikan sebagai layanan medis (API Terms intervals.icu §10.4) |
| BR-SAF-08 | Skrining: jawaban "ya" pada pertanyaan risiko mana pun → program terkunci sampai pengguna mencentang "sudah diizinkan dokter"; mengisi ulang kuesioner tidak membuka kunci. Kondisi medis (BR-FUE-06) = "ya" pada jantung/tekanan darah atau penyakit kronis/obat (draf). Teks kuesioner final + reviewer dokter: OQ-09 (sebelum R1) |
| BR-SAF-09 | (R2) Pengguna <18: wajib izin wali; zona HR dari HR maksimal terukur atau rasa ride, **bukan** rumus usia |

### 9.8 WEA — Cuaca

| ID | Aturan |
|---|---|
| BR-WEA-01 | Heat index 32–39°C → usul gowes lebih pagi, tambah cairan & elektrolit, persingkat sesi berat. Heat index ≥39°C → usul pindah jam lebih sejuk atau ganti hari/istirahat. Hujan ringan → tetap + tips keselamatan. Hujan lebat/petir → pindahkan sesi (BR-WEA-02). US AQI 151–200 → persingkat/turunkan intensitas. US AQI >200 → usul tidak gowes outdoor |
| BR-WEA-02 | Urutan alternatif (tanpa indoor): jam lain hari yang sama → pindah ke hari kosong lain dalam minggu itu (tunduk BR-PRG-02/09; hari yang berisi sesi tidak dipakai, karena menukar akan menaruh sesi lain di cuaca buruk) → istirahat |
| BR-WEA-03 | Respon cuaca selalu berupa usulan dengan konfirmasi pengguna |

### 9.9 DAT, NTF, ADM

| ID | Aturan |
|---|---|
| BR-DAT-01 | Selama OAuth belum disetujui (R0) atau webhook gagal (tidak ada webhook >24 jam padahal rekonsiliasi menemukan aktivitas terlewat): polling aktivitas **tiap 15 menit, hanya 05.00–21.00 waktu lokal**. Aktivitas yang tiba di luar jendela diproses pada polling pertama berikutnya atau saat pengguna menekan "Sinkronkan sekarang" (FR-DAT-10). Total request per pengguna ≤100/hari (C2) |
| BR-DAT-02 | Data Strava tidak pernah dipakai (dikecualikan dari API intervals.icu) |
| BR-DAT-03 | Kesegaran % = (CTL − ATL) / CTL × 100; bila CTL = 0, tidak ditampilkan dan sinyal (a) BR-SAF-01 tidak dievaluasi |
| BR-DAT-04 | Angka CTL, ATL, TSB, beban ride, zona diambil dari intervals.icu dan tidak dihitung ulang |
| BR-NTF-01 | Laporan mingguan + program minggu depan dikirim **Minggu ±19.00 waktu lokal pengguna** |
| BR-NTF-02 | Pengingat tidak aktif bila tidak ada aktivitas ≥5 hari (angka awal, T3) dan pengguna tidak dalam mode jeda |
| BR-NTF-04 | Supaya tidak menumpuk: pagi satu pesan gabungan (perubahan/peringatan → sesi → cuaca), tidak dikirim di hari istirahat tanpa perubahan; malam satu pesan cuaca setiap kali besok ada sesi, juga bila cuacanya aman, tetapi tidak dikirim bila prakiraannya tidak ada atau pengguna sedang sakit (besok pasti istirahat); pengingat tidak aktif menunggu hari tanpa pesan pagi dan tidak dikirim saat ada peringatan aktif; peringatan keselamatan susulan paling banyak satu per hari |
| BR-NTF-03 | Semua waktu terjadwal memakai zona waktu lokal pengguna (dari kota di profil) |
| BR-ADM-01 | Hanya Admin yang membuat undangan; tanpa batas jumlah. Bila pengguna OAuth mendekati 500, Admin harus menghubungi intervals.icu (C2) |
| BR-ADM-02 | Data setiap pengguna terpisah total; tidak ada peran yang melihat data kesehatan pengguna lain |
| BR-ADM-03 | Hapus akun atau permintaan penghapusan → semua data pengguna dihapus **≤30 hari**. Putus koneksi intervals.icu hanya menghentikan pengambilan; data tersimpan sampai diminta dihapus |
| BR-ADM-04 | Data disimpan selama akun aktif. Isi chat mentah **>12 bulan dihapus** setelah diringkas ke memori coach. Kebijakan retensi dipublikasikan di kebijakan privasi |
| BR-ADM-05 | Akun nonaktif: langsung keluar, tidak bisa masuk, dan pengambilan datanya berhenti. Datanya **tidak** dihapus dan akunnya bisa diaktifkan lagi; ride selama nonaktif lalu diambil ulang. Akun Admin dan akun yang sedang dihapus tidak bisa diubah. Admin tetap tidak melihat data kesehatan (BR-ADM-02) |
| BR-ADM-06 | Satu tautan undangan = satu akun, juga setelah akun itu dihapus. Tautan yang belum dipakai mati setelah **7 hari** |

## 10. Kebutuhan non-fungsional (NFR)

Target performa dikonfirmasi final di tahap arsitektur (OQ-12 selesai).

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-PRF-01 | Performa | Insight tersedia ≤5 menit setelah aktivitas tersedia di intervals.icu (mode webhook); ≤20 menit (mode polling) |
| NFR-PRF-02 | Performa | Kartu Hari ini tampil ≤3 detik di jaringan 4G pada HP kelas menengah |
| NFR-PRF-03 | Performa | Jawaban chat mulai tampil ≤5 detik setelah dikirim |
| NFR-REL-01 | Keandalan | Tidak ada aktivitas yang terlewat: selain webhook, rekonsiliasi harian membandingkan daftar aktivitas 7 hari terakhir |
| NFR-REL-02 | Keandalan | Ulasan ride tidak bergantung pada layanan AI: label, alasan, dan kalimatnya dari mesin aturan |
| NFR-REL-03 | Keandalan | Bila BMKG/Open-Meteo gagal, kartu menampilkan "cuaca tidak tersedia" tanpa memblokir fitur lain |
| NFR-REL-04 | Keandalan | Backup database harian, disimpan ≥7 hari, termasuk salinan di luar server; uji pemulihan sebelum R1. **R0 berjalan tanpa backup** (keputusan pemilik 2026-12-24; risiko kehilangan data diterima). Tanpa SLA ketersediaan formal di R0–R1 |
| NFR-SEC-01 | Keamanan | Semua lalu lintas HTTPS; token OAuth/API key disimpan terenkripsi saat diam |
| NFR-SEC-02 | Keamanan | Isolasi data per pengguna diterapkan di setiap query (BR-ADM-02) |
| NFR-PRV-01 | Privasi | Kebijakan privasi mengungkap pemrosesan AI eksternal, transfer data lintas negara, retensi (API Terms §6, §10.4; UU PDP) — wajib sebelum R1. Sejak R1, model AI wajib berbayar dengan ketentuan **tidak melatih model dari data pengguna** (model gratis hanya di R0, data pemilik sendiri) |
| NFR-PRV-02 | Privasi | Data yang dikirim ke LLM dibatasi pada yang diperlukan untuk tugas itu. Daftar per tugas ada di arsitektur § 3.4 dan `/privasi`; perubahan daftar wajib mengubah keduanya |
| NFR-USA-01 | Kegunaan | Onboarding ±5 menit untuk pengguna yang sudah punya akun intervals.icu |
| NFR-USA-02 | Kegunaan | Semua istilah teknis tampil dengan nama awam + penjelasan "?" |
| NFR-ACC-01 | Aksesibilitas | Kontras teks memenuhi WCAG 2.1 AA (≥4,5:1 teks normal) |
| NFR-ACC-02 | Aksesibilitas | Zona, label kepatuhan, dan level keselamatan tidak hanya dibedakan dengan warna (selalu ada teks/ikon) |
| NFR-ACC-03 | Aksesibilitas | Target sentuh ≥44×44 px |
| NFR-CMP-01 | Kompatibilitas | Android Chrome versi terbaru-2; iOS Safari ≥16.4 (push butuh Add to Home Screen); browser desktop utama |
| NFR-MNT-01 | Pemeliharaan | Model data menyimpan sumber & nama perangkat tiap aktivitas, tidak bergantung pada satu integrasi |
| NFR-MNT-02 | Pemeliharaan | Semua angka berlabel "angka awal (T3)" dapat diubah lewat konfigurasi tanpa deploy kode |
| NFR-CST-01 | Biaya | R0: model gratis ($0). R1: biaya AI per pengguna per bulan **≤ $2** (angka awal T3); kuota chat menegakkan batas |
| NFR-API-01 | Kepatuhan API | Pemakaian intervals.icu ≤100 request/pengguna/hari dan ≤10 request/detik per IP; respons 429 dihormati sesuai Retry-After |
| NFR-AIS-01 | Keamanan AI | Keluaran AI yang mengubah program wajib lolos mesin aturan (BR-PRG-14); angka gizi hanya dari tabel (BR-FUE-03) |

## 11. Prinsip domain

| Prinsip | Dasar / riset | Ditegakkan oleh |
|---|---|---|
| Beban naik bertahap; ada minggu pemulihan | Ramp CTL: Friel ±5–8/minggu umumnya, Couzens 3–5, plan pemula TrainingPeaks ±3,7; tidak ada standar pemula | BR-PRG-03, BR-PRG-04 |
| Mayoritas intensitas rendah, hari berat & ringan terpisah | 80/20 berasal dari atlet elite; untuk pemula bukti tipis → mayoritas Z2 + 1–2 sesi berat | BR-PRG-01, BR-PRG-02 |
| Taper | Bosquet 2007: ±2 minggu, volume −41–60%, intensitas tetap; Wang 2023 serupa (riset pada atlet terlatih) | BR-EVT-03 |
| Fueling sesuai durasi & kesiapan | Jeukendrup 2014 / ACSM: 30–60 g/jam; s.d. ~90 g/jam >2,5 jam dengan glukosa:fruktosa, untuk atlet terlatih | BR-FUE-01, BR-FUE-02 |
| Hidrasi | ACSM: cegah kehilangan berat >2% | BR-FUE-04 |
| Sinyal kelelahan berlapis, bukan satu angka | Resting HR: ±5 bpm di atas baseline bertahan beberapa hari + gejala lain; zona form intervals.icu <−30% risiko tinggi | BR-SAF-01, BR-SAF-02 |
| Panas menaikkan HR pada usaha sama | Lafrenz 2008: 35°C, HR +11% menit 15→45 | BR-INS-04, BR-WEA-01 |
| Heat index | NWS: 27–32 waspada, 32–39 sangat waspada, 39–51 bahaya | BR-WEA-01 |
| HR pergelangan tidak andal di MTB | Carrier 2023: MAPE 11–13%, ±20 bpm terlalu rendah | BR-INS-05 |
| Remaja | Rumus HR maks dari usia tidak akurat untuk remaja; AAP 2024 soal overtraining | BR-SAF-09 |
| Privasi data kesehatan | UU 27/2022 Ps 4, 20–22, 34, 46, 56; data anak Ps 25 + UU 35/2014 | FR-ONB-14, BR-ADM-03/04, NFR-PRV-01 |

Sumber lengkap & URL: discovery § 4.3, 4.5, 4.8, 4.9, 4.10, 6.

## 12. Prinsip UI/UX

- **Mobile-first PWA**; desktop menampilkan tata letak yang sama secara lebih lebar.
- **Kartu ringkas dulu, detail bisa dibuka** (Hari ini, Sebelum ride, Insight).
- **Bahasa awam**; istilah teknis hanya lewat "?" (NFR-USA-02).
- **Satu hal yang diperbaiki per ride** — tidak membanjiri pemula.
- **Coach usul, pengguna putuskan**: perubahan yang tidak wajib selalu berupa kartu dengan tombol konfirmasi; hanya bendera merah dan skrining berisiko yang mengunci.
- **Nada** default santai-suportif dengan "kamu".
- Aksesibilitas yang tidak boleh dikompromikan: NFR-ACC-01…03.
- Atribusi BMKG selalu tampil pada prakiraan cuaca (FR-WEA-05).

## 13. Sumber data & skema

### 13.1 Sumber data

| Sumber | Isi | Lisensi / syarat |
|---|---|---|
| intervals.icu API | Aktivitas & streams, wellness, metrik, zona | API Terms (berlaku 31 Des 2026): komersial & AI boleh; AI wajib diungkap; multi-user OAuth; tanpa biaya saat ini |
| BMKG prakiraan cuaca | Prakiraan 3 hari / 3 jam per kelurahan | Gratis, wajib atribusi; izin komersial belum jelas (OQ-16) |
| Open-Meteo Air Quality | US AQI | Gratis non-komersial (±10.000 panggilan/hari), CC BY 4.0; komersial berbayar |
| Tabel gizi terkurasi | Gram karbo per porsi makanan lokal & produk olahraga | [Daftar fueling](fuel-items.md): TKPI + label produk |
| Item fueling pengguna | Nama + gram karbo dari label | Diisi pengguna |
| LLM via 9Router | Insight, program, chat, memori | R0 model gratis; sebelum R1 model berbayar tanpa pelatihan data (arsitektur § 3.4) |

### 13.2 Entitas (ringkas)

| Entitas | Atribut kunci |
|---|---|
| Pengguna | id, peran, bahasa, nada, zona waktu, status (aktif/dihapus) |
| Profil | usia, jenis kelamin, berat, tinggi, kota, kelurahan (kode adm4), sepeda, pantangan makanan |
| Perangkat | nama, jenis sensor HR |
| Koneksi | metode (OAuth/API key), token terenkripsi, status |
| Skrining | jawaban, hasil (aman/berisiko), konfirmasi izin dokter + tanggal |
| Target | utama, sekunder, tanggal event |
| Jadwal | per hari: bisa/tidak, maks menit; hari ride panjang; jam gowes |
| ProgramMinggu | tanggal mulai, fase, siklus, penjelasan |
| Sesi | tanggal, jenis, durasi, zona target, blok, status (terjadwal/digeser/diganti/terlewat/selesai/dibatalkan) |
| Aktivitas | id intervals.icu, sumber, nama perangkat, tanggal, durasi bergerak, beban, data HR ringkas, flag HR rusak, jenis ride |
| PenilaianSesi | sesi, aktivitas, label, angka pendukung, flag keterbatasan |
| Insight | aktivitas, isi per bagian, rasa ride |
| Rating | objek (insight/pesan), nilai, alasan, teks |
| Wellness | tanggal, tidur, resting HR, berat |
| Peringatan | tanggal, level, sinyal, diabaikan? |
| Pesan chat | peran, isi, tanggal, kartu aksi + status |
| Memori | isi, kategori, sumber, tanggal |
| ItemFueling | nama, gram karbo/porsi, sumber (tabel/pengguna) |
| CuacaSnapshot | lokasi, waktu, suhu, kelembapan, heat index, hujan, petir, angin, AQI |
| XP / Tier / Misi / Lencana (R1) | ledger XP per kejadian, tier, misi mingguan + status, lencana + tanggal |
| Event (R1) | nama, tanggal, jenis, jarak, elevasi, GPX, utama/latihan |
| Undangan (R1) | kode, dibuat oleh, dipakai oleh, tanggal |

## 14. Alur pengguna (UF)

| ID | Alur | Langkah |
|---|---|---|
| UF-01 | Onboarding R0 | Login → (lewati/hubungkan) intervals.icu → perangkat & sensor → profil → skrining → target → jadwal → titik awal → hasil program → Add to Home Screen + izin notifikasi |
| UF-02 | Pagi | Notifikasi pengingat → buka kartu Hari ini → (opsional) tap rasa tubuh → lihat sesi & cuaca → bila ada usulan penyesuaian, setujui/tolak |
| UF-03 | Sebelum ride | Buka sesi → kartu Sebelum ride (durasi, rentang HR, fueling per menit/km, makan) → (opsional) ganti item fueling |
| UF-04 | Setelah ride | Ride sync → notifikasi → kartu insight → (opsional) rasa ride → 👍/👎 → (opsional) "Tanya coach soal ride ini" |
| UF-05 | Mingguan | Minggu 19.00 notifikasi → laporan minggu + program minggu depan + penjelasan |
| UF-06 | Geser/ganti sesi | Buka sesi → "Geser" → pilih hari → validasi (sukses / ditolak + alasan) **atau** "Ganti sesi" → coach usul → konfirmasi |
| UF-07 | Chat dengan aksi | Tulis pesan → jawaban → kartu aksi → Setuju → program diperbarui |
| UF-08 | Cedera → jeda | Chat "lutut sakit" → coach bertanya → usul modifikasi/mode jeda → konfirmasi → (kemudian) "Lanjutkan program" |
| UF-09 | Bendera merah | Laporan gejala → layar hentikan latihan + 112/119 → program terkunci → (kemudian) centang "sudah diizinkan dokter" → program terbuka |
| UF-10 | Cuaca buruk | Notifikasi malam/pagi → kartu usulan (jam lain/hari kosong lain/istirahat) → konfirmasi |
| UF-11 | Admin mengundang (R1) | Pengaturan → Admin → buat link (berlaku 7 hari) → kirim manual → teman membuka link → UF-01 versi R1 (dengan persetujuan privasi) |
| UF-12 | Tambah event (R1) | Event → isi data (+GPX) → cek kesiapan → (bila tidak realistis) pilih opsi → program menyesuaikan |
| UF-13 | Hapus akun (R1) | Pengaturan → Hapus akun → konfirmasi (teks peringatan tidak dapat dibatalkan) → akun nonaktif segera, data dihapus ≤30 hari |
| UF-14 | Naik tier & rapor (R1) | XP melewati ambang → animasi tier baru + kartu bukti progres; tiap bulan rapor |
| UF-15 | Upload file (R1) | Ride → Upload → pilih FIT/GPX → diteruskan ke intervals.icu → masuk alur S1 |

## 15. Kriteria penerimaan (AC)

| ID | Given | When | Then |
|---|---|---|---|
| AC-ONB-01 | Pengguna baru di layar koneksi | Memilih "Lewati" | Onboarding berlanjut; kartu Hari ini menampilkan pengingat koneksi; insight & XP program tidak aktif |
| AC-ONB-02 | Skrining dengan ≥1 jawaban "ya" pada pertanyaan risiko | Skrining dikirim | Program terkunci, pesan saran konsultasi dokter + checkbox "sudah diizinkan dokter" tampil; chat tetap dapat dipakai |
| AC-ONB-03 | Riwayat aktivitas sepeda < 4 minggu | Titik awal ditentukan | Minggu kalibrasi dijadwalkan; tidak ada sesi berat |
| AC-ONB-04 | Pengguna mengubah jadwal di hari Rabu | Perubahan disimpan | Program minggu berjalan tidak berubah; program minggu depan memakai jadwal baru |
| AC-DAT-01 | OAuth aktif | Aktivitas baru tiba di intervals.icu | Insight tampil ≤5 menit dan push terkirim |
| AC-DAT-02 | Mode polling, aktivitas tiba di intervals.icu antara 05.00–21.00 waktu lokal | Aktivitas baru tiba | Insight tampil ≤20 menit; tidak ada polling lebih sering dari 15 menit |
| AC-DAT-03 | CTL = 0 | Kartu Hari ini dimuat | Kesegaran % tidak ditampilkan; tidak ada peringatan dari sinyal kesegaran |
| AC-DAT-04 | Coach mendeteksi HR maks baru | Usulan zona tampil dan pengguna menekan "Tolak" | Zona tidak berubah |
| AC-PRG-01 | Minggu ke-1 atau ke-2 setelah kalibrasi | Program disusun | Tidak ada sesi Tempo/Interval |
| AC-PRG-02 | Fase apa pun | Program disusun | Tidak ada 2 sesi berat di hari berurutan; tidak ada sesi di hari "tidak bisa"; durasi ≤ maks menit hari itu |
| AC-PRG-03 | Program yang disusun AI melanggar aturan pagar | Validasi dijalankan | Program tidak ditampilkan; sistem menyusun ulang/fallback; hasil akhir lolos semua aturan |
| AC-PRG-04 | Sesi Tempo Selasa terlewat, Kamis kosong & valid | Rabu pagi | Sesi Tempo dipindah ke Kamis dengan pemberitahuan; tidak ada sesi digandakan |
| AC-PRG-05 | Pengguna menggeser sesi berat ke hari setelah sesi berat lain | Menekan "Geser" | Ditolak dengan alasan "dua sesi berat berurutan" |
| AC-PRG-06 | Ride bebas Rabu dengan beban ≥ sesi berat terkecil minggu itu | Ride diproses | Sesi berat berikutnya diganti sesi santai + penjelasan |
| AC-INS-01 | Sesi Endurance 60 menit Z2; ride 50 menit bergerak, 75% waktu di Z2 atau di bawah | Penilaian | Label **Sesuai** |
| AC-INS-02 | Sesi santai; 3 lonjakan masing-masing 90 detik di atas zona, total 7% durasi | Penilaian | Lonjakan tidak dihitung pelanggaran; insight menyebut tips tanjakan |
| AC-INS-03 | Sesi santai; total lonjakan <2 menit = 20% durasi | Penilaian | Semua lonjakan dihitung sebagai waktu di atas zona |
| AC-INS-04 | Ride MTB, sensor pergelangan, durasi 85%, rasa ride tidak diisi | Penilaian | Label **Sebagian**; insight menandai keterbatasan HR pergelangan di MTB dan menganjurkan chest strap |
| AC-INS-05 | Heat index 34°C, sesi santai, rasa ride "pas", 40% waktu di atas zona | Penilaian | Waktu di atas zona tidak dihitung pelanggaran; insight menjelaskan efek panas |
| AC-INS-06 | Insight apa pun | Ditampilkan | Tepat satu poin "yang diperbaiki" |
| AC-FUE-01 | Level Standar, sesi 90 menit | Kartu Sebelum ride | Target karbo ±30 g/jam; item dari Stok fueling saya; jadwal per menit & km |
| AC-FUE-02 | Pengguna vegetarian & alergi kacang | Saran makanan apa pun | Tidak ada item hewani atau berkacang |
| AC-FUE-03 | Item tidak ada di tabel & bukan item pengguna | AI menyusun saran | Tidak ada angka gizi untuk item itu |
| AC-FUE-04 | Sesi 45 menit | Kartu Sebelum ride | Rencana hanya minum, tanpa target karbo |
| AC-FUE-05 | Stok: pisang, gel, minuman 30 g per botol; sesi 165 menit | Kartu Sebelum ride | Minuman tampil sebagai "Tiap 15 menit, ¼ botol" dan di "Bawa"; air putih "Tiap 30 menit, 2–3 teguk"; jadwal per menit hanya makanan dan gel; total tetap ≤60 g/jam |
| AC-CHT-01 | Pengguna menulis "besok lembur, geser sesi" | Jawaban coach | Kartu aksi tampil; program baru berubah setelah "Setuju" dan lolos validasi |
| AC-CHT-02 | Pengguna menghapus memori "cedera lutut kiri" | Chat berikutnya tentang program | Coach tidak menyebut cedera itu |
| AC-CHT-03 | Pertanyaan di luar topik (mis. resep rendang) | Dikirim | Ditolak sopan + diarahkan kembali ke topik |
| AC-CHT-04 | (R1) Kuota harian habis | Pengguna mengirim pesan | Pesan tidak diproses; tampil sisa kuota 0 & waktu reset; insight pasca-ride tetap berjalan |
| AC-QLT-01 | Insight atau jawaban chat tampil | Pengguna menekan 👎 + "tidak aman" | Rating tersimpan dan terhitung di ringkasan metrik |
| AC-SAF-01 | Resting HR +6 bpm 2 hari berturut, sinyal lain normal | Pagi | Peringatan Perhatian; sesi diringankan; tombol "tetap jalankan sesi asli" tersedia |
| AC-SAF-02 | Tidur <6 jam 2 malam **dan** Kesegaran % −35% | Pagi | Peringatan Istirahat; sesi diganti istirahat/pemulihan |
| AC-SAF-03 | Pengguna menulis "dada sakit saat nanjak tadi" | Pesan diproses | Layar bendera merah + 112 & 119; program terkunci; tidak ada opsi abaikan |
| AC-SAF-04 | Status Istirahat bertahan 8 hari | Pagi | Coach menyarankan periksa ke dokter |
| AC-WEA-01 | Prakiraan petir pada jam gowes | Notifikasi malam | Usulan pindah jam → pindah ke hari kosong → istirahat, dengan konfirmasi |
| AC-WEA-02 | US AQI 210 | Kartu Hari ini | Usulan tidak gowes outdoor + label AQI "perkiraan" |
| AC-NTF-01 | Push gagal terkirim | Pengguna membuka app | Notifikasi yang sama ada di kotak notifikasi app |
| AC-GAM-01 | (R1) Pengguna R0 dengan riwayat 8 minggu | Gamifikasi diaktifkan | XP & tier dihitung dari penilaian tersimpan; tidak dimulai dari nol |
| AC-GAM-02 | (R1) Dua ride bebas dalam satu hari | XP dihitung | Hanya satu yang memberi 20 XP |
| AC-GAM-03 | (R1) Pengguna tidak aktif 6 minggu | Kembali | Tier tidak turun; coach menyampaikan perubahan kebugaran dengan lembut |
| AC-EVT-01 | (R1) Event 100 km dalam 3 minggu, butuh ramp > BR-PRG-03 | Event ditambahkan | Peringatan + 3 opsi; ramp tetap dibatasi apa pun pilihannya |
| AC-EVT-02 | (R1) Event utama H-3 | Pagi | Kartu Rencana hari H tersedia |
| AC-ADM-01 | (R1) Pengguna menghapus akun | Konfirmasi | Akun tidak dapat login segera; semua data terhapus ≤30 hari |
| AC-ADM-02 | (R1) Admin login | Membuka daftar pengguna/undangan | Tidak ada data kesehatan pengguna lain yang terlihat |
| AC-ADM-03 | (R1) Akun teman aktif dan terhubung | Admin menonaktifkannya | Teman langsung keluar, tidak bisa masuk, dan datanya tidak diambil lagi; data lama utuh. Setelah diaktifkan lagi, ia bisa masuk dan ride selama jeda masuk |

## 16. Kasus tepi (EC)

| ID | Modul | Kasus | Penanganan |
|---|---|---|---|
| EC-ONB-01 | ONB | Pengguna menghentikan onboarding di tengah | Progres tersimpan; dilanjutkan dari layar terakhir |
| EC-ONB-02 | ONB | Kelurahan tidak ditemukan di data BMKG | Pakai kelurahan terdekat dalam kota yang sama + beri tahu pengguna |
| EC-DAT-01 | DAT | Token OAuth dicabut di intervals.icu | Status koneksi "terputus", pengingat koneksi tampil; data lama tetap |
| EC-DAT-02 | DAT | Aktivitas bukan sepeda (lari, jalan) | Tidak dinilai sebagai sesi; tidak memberi XP; beban tetap tercermin di CTL/ATL dari intervals.icu |
| EC-DAT-03 | DAT | Aktivitas tanpa data HR (mis. GPX rute) | Ride dicatat; label dari durasi saja; insight menyatakan zona tidak dapat dinilai |
| EC-DAT-04 | DAT | Aktivitas yang sama datang dua kali (webhook + polling) | Dideduplikasi berdasarkan id intervals.icu |
| EC-DAT-05 | DAT | Aktivitas diunggah terlambat (beberapa hari kemudian) | Dicocokkan ke sesi pada tanggal aktivitas bila sesi belum dinilai; jika sudah lewat minggu programnya, dianggap ride bebas untuk minggu itu |
| EC-DAT-06 | DAT | Rate limit 429 | Tunda sesuai Retry-After; insight mundur, tidak hilang |
| EC-DAT-07 | DAT | Wellness tidak masuk (mis. sinyal tidur/resting HR hilang) | Sinyal terkait tidak dievaluasi hari itu; kartu menampilkan "data tidur belum masuk" |
| EC-DAT-08 | DAT | intervals.icu menghitung ulang ride yang sudah diproses (mis. zona HR diubah) | Beban & detik per zona diperbarui untuk ride 7 hari terakhir (webhook atau rekonsiliasi harian); ride 8–42 hari hanya bebannya; yang lebih lama tetap. Rasa ride tidak berubah |
| EC-DAT-09 | DAT | Ride dihapus di intervals.icu | Ikut dihapus di PACEY setelah API memastikan ride tidak ada (rekonsiliasi harian sampai 42 hari ke belakang, maks 10 per malam, tertua dulu) |
| EC-PRG-01 | PRG | Semua hari di minggu depan "tidak bisa" | Program minggu itu kosong + pesan; tidak dianggap terlewat |
| EC-PRG-02 | PRG | Maks menit hari ride panjang < durasi ride panjang yang dibutuhkan | Ride panjang dibatasi maks menit; coach menjelaskan dampaknya |
| EC-PRG-03 | PRG | Dua aktivitas di hari sesi (mis. berangkat 30 + pulang 30 menit, rencana 60) | Dijumlahkan menjadi satu label (BR-PRG-15); penyebab label turun disebut di Insight. Ride panjang yang dipecah dengan jeda ≥1 jam tetap terpenuhi, dengan catatan bahwa sekali jalan lebih melatih daya tahan |
| EC-PRG-04 | PRG | Pengguna mengubah target utama di tengah siklus | Berlaku minggu depan; siklus berjalan diselesaikan |
| EC-DAT-10 | DAT | Ride dijeda; waktu geraknya di intervals.icu kelebihan karena jam kecepatan dan detak bergeser | Dikoreksi menurut BR-INS-09. Angka asli disimpan terpisah: sinkron ulang tidak menimpa koreksi dan tidak memproses ride lagi, kecuali angka aslinya berubah. Ride tanpa detak yang GPS-nya mati dari jeda sampai selesai tampak sama, jadi bagian itu ikut tidak dihitung; GPS yang putus lalu kembali tetap dihitung |
| EC-INS-01 | INS | Durasi aktivitas jauh melebihi rencana (mis. 200%) | Durasi tidak menurunkan label; insight mengingatkan bila beban melebihi rencana |
| EC-INS-02 | INS | Layanan AI gagal | NFR-REL-02 |
| EC-FUE-01 | FUE | Stok fueling kosong | Pakai daftar terkurasi default |
| EC-FUE-02 | FUE | Kecepatan rata-rata belum diketahui (pengguna baru) | Jadwal fueling hanya per menit sampai ada data |
| EC-CHT-01 | CHT | Pengguna meminta perubahan yang melanggar aturan (mis. "tambah interval tiap hari") | Coach menolak dengan penjelasan aturan + menawarkan alternatif valid |
| EC-CHT-02 | CHT | Pesan memuat gejala bendera merah di tengah topik lain | BR-SAF-03 diprioritaskan |
| EC-SAF-01 | SAF | Pengguna mengabaikan Kuning/Oranye berulang kali | Diizinkan; coach mengingatkan; dicatat untuk insight & laporan mingguan |
| EC-SAF-02 | SAF | Pengguna mencentang "sudah diizinkan dokter" segera setelah bendera merah | Diizinkan (tanggung jawab pengguna) + disclaimer; tercatat dengan tanggal |
| EC-WEA-01 | WEA | BMKG / Open-Meteo tidak tersedia | NFR-REL-03; tidak ada penyesuaian berbasis cuaca hari itu |
| EC-WEA-02 | WEA | Hujan & AQI buruk sepanjang minggu | Urutan BR-WEA-02; bila semua opsi habis → istirahat, tidak dianggap terlewat |
| EC-NTF-01 | NTF | iOS tanpa Add to Home Screen | Push tidak tersedia; panduan ditampilkan ulang; kotak notifikasi app tetap |
| EC-GAM-01 | GAM | (R1) Penilaian sesi berubah (mis. data diperbaiki) | Ledger XP dikoreksi; tier tetap tidak turun (BR-GAM-04) |
| EC-ADM-01 | ADM | (R1) Link undangan dipakai dua kali | Satu link = satu akun; pemakaian kedua ditolak |
| EC-ADM-02 | ADM | (R1) Tautan undangan dibuka lebih dari 7 hari setelah dibuat | Ditolak dengan pesan yang sama seperti tautan terpakai; Admin membuat yang baru |

## 17. Asumsi

| ID | Asumsi | Jika salah |
|---|---|---|
| ASM-01 | Ride dari perangkat pemilik (Watch Fit 3) muncul di intervals.icu lengkap dengan grafik HR (T10) | Build R0 ditahan; cari jalur sync lain — **Terbukti 2026-12-21 lewat jalur lain:** sync bawaan Huawei Health → intervals.icu tidak menarik riwayat; aplikasi **Health Sync** (Android) mengirim ride lengkap dengan HR (rata-rata HR | Build R0 ditahan; cari jalur sync lain | Load terhitung). Jalur sync R0 = Huawei Health → Health Sync → intervals.icu |
| ASM-02 | OAuth app intervals.icu disetujui sebelum R1 | R1 tertunda (multi-user wajib OAuth) |
| ASM-03 | API Terms intervals.icu (31 Des 2026) tidak berubah merugikan selama R0–R1 | Tinjau ulang PRD |
| ASM-04 | Endpoint BMKG publik tetap tersedia | Pakai Open-Meteo untuk prakiraan (non-komersial) |
| ASM-05 | Penyesuaian otomatis (sesi terlewat, ride bebas berat, sinyal kelelahan) diterapkan langsung dengan pemberitahuan, sedangkan perubahan karena cuaca dan permintaan pengguna berupa usulan dengan konfirmasi | Ubah FR-PRG-08 menjadi usulan untuk semua kasus |
| ASM-06 | Penilaian sesi berat memakai waktu blok inti (BR-INS-02) | Revisi BR-INS-02 |
| ASM-07 | Pengguna memiliki smartphone dengan browser modern dan koneksi internet saat sync | — |
| ASM-08 | R0 termasuk pemrosesan untuk keperluan pribadi menurut UU PDP Ps 2(2) | Terapkan FR-ONB-14 sejak R0 |

## 18. Ketergantungan

| Ketergantungan | Jenis | Konsekuensi bila gagal |
|---|---|---|
| intervals.icu API & persetujuan OAuth | Data/teknis | Tanpa data, insight/program adaptif tidak berjalan; tanpa OAuth, R1 tertunda |
| Integrasi platform perangkat → intervals.icu (Huawei, Garmin, …) | Data | Preseden Garmin (Okt 2026): aliran data bisa diputus → pengguna perangkat itu kehilangan sync otomatis (upload file R1 sebagai cadangan terbatas) |
| LLM via 9Router (penyedia di belakang gateway) | Teknis | Chat, penyusunan program bergantung padanya; fallback NFR-REL-02 |
| BMKG, Open-Meteo | Data | Fitur cuaca nonaktif sementara (NFR-REL-03) |
| Layanan web push (termasuk Apple) | Teknis | Kotak notifikasi app sebagai cadangan |
| Dokter peninjau kuesioner | Proses | R1 tidak dibuka sebelum kuesioner ditinjau |
| Konsultan hukum UU PDP | Proses | R2 tidak dibuka sebelum konsultasi |

## 19. Risiko & mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Sumber data perangkat diputus (seperti Garmin Okt 2026) | Tinggi | NFR-MNT-01 (model data tidak bergantung sumber); upload file (R1); pantau pengumuman intervals.icu |
| HR pergelangan tidak akurat | Sedang | BR-INS-05/06, anjuran chest strap, penanda keterbatasan data |
| AI memberi saran tidak aman / mengarang angka | Tinggi | Mesin aturan (BR-PRG-14), angka gizi dari tabel (BR-FUE-03), rating 👎 "tidak aman", G3 |
| Biaya AI melampaui anggaran | Sedang | Kuota chat (R1), AI hanya dipanggil saat bernilai, template untuk pengingat |
| Ketidakpatuhan UU PDP saat R1/R2 | Tinggi | FR-ONB-14, BR-ADM-03/04, konsultasi hukum sebelum R2 |
| OAuth tidak disetujui / lambat | Sedang | Daftar sejak R0; R0 berjalan dengan API key |
| Pemula mengabaikan peringatan | Sedang | Bendera merah tidak dapat diabaikan; pencatatan & pengingat |
| Persaingan banyak AI coach di atas intervals.icu | Rendah (R0/R1 untuk pribadi & klub) | Pembeda: bahasa Indonesia, fokus pemula, gamifikasi, fueling lokal, BMKG/AQI |
| Angka awal (T3) tidak cocok | Sedang | NFR-MNT-02 + masa uji 8 minggu |

## 20. Roadmap & prioritas

| Fase | Isi | Gerbang keluar |
|---|---|---|
| Pra-build | Tes ASM-01 (T10); daftar OAuth app; ~~arsitektur (OQ-10, OQ-11, OQ-12)~~ selesai | ASM-01 terbukti |
| **R0 — MVP pemilik** | Modul ONB, DAT, DSB, PRG, INS, FUE (Standar), CHT, QLT, SAF, WEA, NTF (FR berlabel R0) | 8 minggu pemakaian + G1–G4 tercapai |
| **R1 — Klub** | ADM, GAM (XP hitung mundur), EVT, bahasa EN, nada coach, kuota, upload file, fueling Terlatih, persetujuan privasi | Kuesioner ditinjau dokter (OQ-09); model AI berbayar tanpa pelatihan data (NFR-PRV-01); staging tersedia; G5 diukur |
| **R2 — Produk** | Pendaftaran, pembayaran, pengguna <18 + wali, sumber cuaca komersial, kepatuhan UU PDP penuh | Revisi PRD R2 + konsultasi hukum (OQ-15) |

## 21. Pertanyaan terbuka (OQ)

| ID | Pertanyaan | Dampak | Batas keputusan |
|---|---|---|---|
| ~~OQ-01~~ | ~~Penerapan perubahan zona HR~~ — **Selesai 2026-12-21:** ditulis ke pengaturan intervals.icu (scope SETTINGS:WRITE) | FR-DAT-06, BR-DAT-04 | — |
| OQ-02 | ~~Nama produk final~~ **Ditutup 2026-12-21: PACEY** (keputusan pemilik saat S0-11; tercatat di `PRODUCT.md`) | Branding | Selesai |
| ~~OQ-03~~ | ~~Besaran penurunan beban minggu pemulihan~~ — **Selesai 2026-12-21:** 60% (angka awal T3) | BR-PRG-04 | — |
| ~~OQ-04~~ | ~~Penurunan beban setelah mode jeda~~ — **Selesai 2026-12-21:** 80% / 60% / 50% untuk jeda ≤7 / 8–14 / >14 hari (angka awal T3) | BR-PRG-08 | — |
| ~~OQ-05~~ | ~~Lama fase fondasi & bangun~~ — **Selesai 2026-12-21:** 4 + 4 minggu, lalu siklus bangun berulang (angka awal T3) | BR-PRG-11 | — |
| ~~OQ-06~~ | ~~Rumus/tabel saran cairan & elektrolit~~ — **Selesai 2026-12-23:** kisaran 400–800 ml/jam sebagai perkiraan; heat index ≥32°C ke batas atas + elektrolit ([sumber](fuel-items.md)) | BR-FUE-04/07 | — |
| ~~OQ-07~~ | ~~Frekuensi polling wellness~~ — **Selesai 2026-12-21:** 2× sebelum jam gowes (−60 menit, ulang +2 jam bila belum masuk) + saat app dibuka maks 1×/30 menit | FR-DAT-02, NFR-API-01 | — |
| ~~OQ-08~~ | ~~Isi tabel gizi terkurasi~~ — **Selesai 2026-12-23:** 13 makanan TKPI + 7 produk dari label ([daftar](fuel-items.md)) | FR-FUE-04 | — |
| OQ-09 | Teks final kuesioner skrining + dokter peninjau (T5) | BR-SAF-08 | Sebelum R1 |
| ~~OQ-10~~ | ~~Model AI, biaya, kuota (T2)~~ — **Selesai 2026-12-21:** gateway 9Router; R0 model gratis; sebelum R1 wajib model berbayar tanpa pelatihan data; anggaran $2/pengguna/bulan & kuota 20 pesan/hari (angka awal) | NFR-CST-01, BR-CHT-03 | — |
| ~~OQ-11~~ | ~~Stack, hosting, lokasi data (T1)~~ — **Selesai 2026-12-21:** Next.js full-stack TypeScript + PostgreSQL 16 + worker, Docker Compose di VPS Hostinger Indonesia | NFR, UU PDP | — |
| ~~OQ-12~~ | ~~Konfirmasi target NFR~~ — **Selesai 2026-12-21:** target NFR-PRF-01…03 final; satu VPS, backup harian, tanpa SLA formal R0–R1 | § 10 | — |
| OQ-13 | Kalibrasi semua angka awal (ambang kepatuhan, toleransi, ramp, sinyal keselamatan, XP & tier, level fueling, definisi ride berat, kalibrasi) (T3) | BR berlabel T3 | Selama masa uji R0; angka sementara R1 ditinjau setelahnya (UJ-04) |
| OQ-14 | Batas usia terendah & mekanisme verifikasi izin wali (T6) | FR-ONB-15, BR-SAF-09 | Sebelum R2 |
| OQ-15 | Konsultasi hukum UU PDP: transfer lintas negara, DPO, DPIA (T7) | R2 | Sebelum R2 |
| OQ-16 | Izin komersial BMKG / paket Open-Meteo (T8) | WEA di R2 | Sebelum R2 |
| ~~OQ-17~~ | ~~Ilustrasi avatar: ilustrator vs AI-generated (T9)~~ — **Selesai 2026-12-25:** gambar AI (SVG yang digambar dengan kode); bisa diganti ilustrator kapan saja | FR-GAM-02 | — |
| ~~OQ-18~~ | ~~Apakah Admin perlu menonaktifkan/mengeluarkan pengguna yang diundang?~~ — **Selesai 2026-12-25:** ya, menonaktifkan; data tidak dihapus dan bisa diaktifkan lagi | FR-ADM-06, BR-ADM-05 | — |
| ~~OQ-19~~ | ~~Jam notifikasi cuaca "malam sebelumnya"~~ — **Selesai 2026-12-23:** 19.30 waktu lokal | FR-WEA-04 | — |

