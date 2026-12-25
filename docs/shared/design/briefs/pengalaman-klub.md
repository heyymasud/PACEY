---
title: Brief layar — Bahasa, nada, kuota chat, unggah ride, fueling Terlatih (R1-B)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Pengalaman klub (R1-B) — PACEY

Task: R1-09 sampai R1-13. Mode: **Operate**. Visual: DESIGN.md (Grafit), tanpa arah atau komponen baru. Melengkapi brief [Pengaturan](pengaturan.md), [Onboarding](onboarding.md), [Coach](coach.md), [Hari ini](hari-ini.md), [Stok fueling](stok-fueling.md), dan [Undangan](undangan.md).

## 1. Bahasa (R1-09)
- **Masuk, Undangan, Persetujuan:** satu tombol teks di bawah formulir, "English" atau "Bahasa Indonesia". Teman membaca undangan dan kebijakan privasi sebelum onboarding, jadi pilihannya harus ada sebelum itu. Bawaannya Indonesia; bahasa HP tidak dipakai menebak.
- **Onboarding layar 1:** pilihan "Bahasa Indonesia" / "English", langsung berlaku.
- **Pengaturan → Aplikasi → Bahasa:** pilihan yang sama. Kalimat "PACEY berbahasa Indonesia dengan nada santai…" diganti baris Bahasa dan Nada coach.
- Yang ikut berganti: semua layar, pesan galat, notifikasi, ulasan ride, penjelasan minggu, dan jawaban coach.
- Yang tidak berganti: tulisan yang sudah tersimpan (obrolan, ulasan, dan notifikasi lama), nama makanan, nama wilayah, alamat halaman, dan halaman contoh komponen.
- Nama latihan (Endurance, Tempo, Interval) dan istilah intervals.icu (CTL, ATL) sama di kedua bahasa. Tanggal, angka, dan satuan mengikuti bahasa (72,5 kg / 72.5 kg).
- Teks keselamatan diterjemahkan setegas aslinya. Nomor 112 dan 119 tetap.

## 2. Nada coach (R1-10)
- **Pengaturan → Aplikasi → Nada coach**, tiga pilihan, masing-masing dengan satu contoh kalimat:
  - **Santai**: "Hari ini santai dulu ya, badanmu butuh pulih."
  - **Formal**: "Hari ini sebaiknya bersepeda santai karena tubuh Anda perlu pulih."
  - **Tegas**: "Hari ini santai. Badanmu butuh pulih."
- Keterangan: "Hanya gaya bahasanya yang berubah. Saran dan batas amannya sama."
- Berlaku untuk jawaban dan ulasan berikutnya. Teks layar, usulan, dan peringatan keselamatan tidak ikut berubah.

## 3. Kuota chat (R1-11)
- Satu baris kecil di atas kotak tulis Coach: "Sisa 14 dari 20 pesan hari ini". Warna `muted`; mulai sisa 3 menjadi tebal dengan ikon.
- **Habis:** "Pesan hari ini sudah habis. Bisa mengobrol lagi besok pukul 00.00." Pesan yang dikirim tidak diproses dan kembali ke kotak tulis.
- Kotak tulis dan tombol Kirim **tetap aktif** saat kuota habis: gejala darurat harus tetap terbaca dan membuka layar 112/119. Pesan gejala tidak memakan kuota.
- Pesan yang gagal dijawab juga tidak memakan kuota. Ulasan ride dan laporan mingguan tidak terpengaruh.

## 4. Unggah ride (R1-12)
- **Tempat:** Pengaturan → Aplikasi → baris **Unggah ride**, dan tautan "Unggah file ride" di kartu "Sudah gowes?" di Hari ini.
- **Isi:** "Pilih file FIT atau GPX dari jam atau bike computer. PACEY meneruskannya ke intervals.icu dan tidak menyimpan filenya." → tombol pilih file bawaan browser → **Unggah**. Satu file, maksimal 25 MB.
- **State:**
  - Mengunggah: "Mengunggah…", tombol nonaktif.
  - Berhasil: "File terkirim. Ride-mu muncul di Hari ini setelah selesai dibaca."
  - File sama: "File ini sudah pernah diunggah. Tidak ada yang dikirim ulang."
  - Salah jenis, kosong, atau terlalu besar: pesan di bawah isian, tanpa mengirim.
  - intervals.icu mati atau batas permintaan habis: pesan galat, file tetap terpilih.
  - Belum terhubung: tautan ke Koneksi.
  - Izin unggah belum ada: "Hubungkan ulang intervals.icu untuk memberi izin unggah." + tombol. Koneksi lama tetap membaca ride seperti biasa.

## 5. Fueling Terlatih (R1-13)
- **Usulan** di Hari ini, memakai kartu keputusan yang ada, setelah usulan cuaca dan zona. Tidak tampil saat program terkunci, dijeda, atau ada kondisi medis.
  - Judul: "Perutmu siap makan lebih banyak?"
  - Besar: "60 → 90 g/jam"
  - Alasan: "Kebugaranmu 52 dan kamu sudah 6 kali ride lebih dari 2,5 jam. Untuk ride sepanjang itu, batas karbo bisa naik sampai 90 gram per jam dari campuran glukosa dan fruktosa. Naikkan pelan-pelan; kalau mual atau kembung, kembali ke Standar."
  - Tombol: **Setuju** dan **Tetap Standar**. Yang ditolak ditawarkan lagi paling cepat setelah 8 minggu.
- **Setelah setuju:** hanya sesi di atas 150 menit yang berubah. Kartu Sebelum ride menulis "Level Terlatih". Bila makanan yang dipilih tidak punya sumber fruktosa yang jelas, batasnya tetap 60 g/jam dan alasannya ditulis.
- **Stok fueling:** satu baris "Level: Terlatih" dengan tombol **Kembali ke Standar**, langsung berlaku.

## 6. Batasan
Target ≥44 px, 320 px, teks 200%, terang dan gelap, pointer dan hover. Teks Inggris lebih panjang atau pendek dari aslinya, jadi kedua bahasa dicek. Hasil diumumkan `role="status"`; fokus ikut bila tombolnya hilang.

## Lampiran A. Angka pembuka fueling Terlatih (T3)

| Kunci | Nilai | Dasar |
|---|---|---|
| `ctl_min` | 50 | Penilaian kami, bukan angka penelitian. TrainRight menyebut CTL 40–100 lazim untuk pesepeda gran fondo non-kompetitif; 50 berada di atas batas bawahnya |
| `long_rides_min` | 6 | Penilaian kami. Penelitian latihan perut memakai 2 minggu latihan harian (Costa dkk. 2017, pelari, 90 g/jam); 6 ride panjang ±6 minggu bila seminggu sekali |

Batas 90 g/jam dan syarat campuran: BR-FUE-02 (Jeukendrup 2014). Sumber: [Jeukendrup 2014](https://pubmed.ncbi.nlm.nih.gov/24791914/), [latihan perut 2 minggu](https://pubmed.ncbi.nlm.nih.gov/28508559/), [CTL menurut TrainRight](https://trainright.com/what-is-chronic-training-load-ctl-and-how-to-use-it-to-improve-performance/). Ditinjau di UJ-04.

## Lampiran B. Gejala darurat dalam bahasa Inggris (BR-SAF-03)

Ditambahkan ke daftar yang sudah disetujui 2026-12-24; istilah Indonesia tidak berubah. Kedua bahasa selalu diperiksa, apa pun bahasa yang dipilih.

- **Langsung mengunci:** chest + pain, pains, hurt, hurts, hurting, tight, tightness, pressure, ache, aches, aching, burning, stabbing, squeezing, discomfort; fainted, fainting, passed out, collapsed, lost consciousness, unconscious; heart attack, arrhythmia, palpitations, irregular heartbeat; heart + irregular, irregularly, pain, hurt, hurts; short of breath, shortness of breath, can't breathe, cannot breathe.
- **Ditanyakan dulu:** chest (sendiri); dizzy, lightheaded, faint, blacked out; vision + dark, black, blurry; heart + racing, pounding, fluttering, skipping a beat; breathe atau breathing + hard, trouble, difficult, struggling; gasping, wheezing, cold sweat; jaw atau left arm + pain, hurts, numb.
- **Diabaikan:** chest strap, chest day, chest workout.
- "I don't have chest pain" ditanyakan dulu, sama dengan "nggak nyeri dada".
