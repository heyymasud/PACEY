---
title: Brief layar — Coach (chat), ingatan coach, bendera merah, penilaian, dan ringkasan
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

> 2026-12-24 (perombakan UI/UX tahap 4; mockup Grafit dan "satu obrolan" disetujui pemilik): § 2 butir 1, 2, dan 7 serta letak penilaian di § 5 diganti susunan di bawah ini. Istilah lama dibaca lewat tabel di DESIGN.md.

## Obrolan sejak 2026-12-24
- **Kepala** selalu terlihat: lambang PACEY, "Coach", tombol "Darurat", dan tombol bundar ke "Yang coach ingat". Isi yang digulir memudar di baliknya. Tombol "Darurat" menempati letak ikon kalender di mockup, karena lompat ke tanggal ditunda.
- **Siapa:** pesan pengguna di kanan berwarna tombol utama; jawaban coach di kiri di gelembung kaca, tanpa nama yang terlihat. Pembaca layar mendengar "Kamu" atau "Coach".
- **Kapan:** tiap hari diawali penanda ("Hari ini", "Kemarin", "Selasa, 22 Desember", tahun ditulis bila berbeda) di tengah, yang menempel di bawah kepala selama harinya dibaca. Tiap pesan punya jam di kanan bawah. Hari dan jam mengikuti HP.
- **Riwayat:** satu obrolan. Pesan lama dimuat sendiri 30 per 30 sebelum pengguna sampai di atas, dan pesan yang sedang dibaca tidak bergeser. Tombol "Muat pesan lama" tetap ada untuk keyboard; bila gagal menjadi "Coba lagi" dan berhenti memuat sendiri.
- **Posisi:** dibuka di pesan terbaru. Setelah pindah halaman lalu kembali, riwayat dan posisinya masih sama; memuat ulang halaman atau keluar mengosongkannya.
- **"Ke terbaru"** melayang di tengah, di atas kotak tulis, saat menjauh dari bawah (isinya memudar di baliknya, jadi tidak ada pesan yang tertutup), dan menjadi "Ada pesan baru" bila ada yang masuk. Pesan baru tidak menarik layar selama riwayat dibaca.
- **"Darurat"** (dibacakan "Lapor gejala darurat") selalu ada di kepala; formulirnya terbuka di atas layar, sama isinya dengan yang di Hari ini. Selama bendera merah, tombol ini diganti blok 112/119 di atas, layar dibuka dari atas, dan pesan lama hanya dimuat lewat tombol.
- **Penilaian:** Membantu/Tidak tampil sebagai dua tombol di bawah gelembung jawaban terakhir. Di jawaban lama terlipat di balik "Nilai jawaban ini", atau tertulis penilaiannya.
- **Usulan** menyatu dengan gelembungnya: baris "Dari" dan "Pindah ke" (atau "Menjadi") dengan gambar kecil sesinya, satu kalimat akibatnya, lalu Setuju dan Tolak sebaris. Tanpa data blok, gambarnya tidak ditampilkan.
- **Kotak tulis:** selalu di bawah layar, juga saat obrolan kosong atau pendek; satu baris berbentuk pil, "Tulis ke coach" sebagai petunjuk di dalamnya, dan tombol panah bundar bernama "Kirim". Selalu berwarna utama, juga saat ada usulan (disamakan dengan mockup atas permintaan pemilik 2026-12-24).
- Menyusul bila riwayat makin panjang: lompat ke tanggal dan pencarian (butuh tambahan server).

# Brief: Coach (Sprint 7) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S7-01, S7-02, S7-03, S7-04, S7-05, S7-06. Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- Malam di sofa atau berdiri di samping sepeda: "besok lembur, geser sesi", "lututku sakit, gimana?", "kenapa sesiku santai terus?". Satu jawaban singkat, dan bila perlu satu kartu untuk disetujui.
- Bukan teman ngobrol serba bisa: cakupannya sepeda, latihan, nutrisi olahraga, dan pemulihan.
- Yang tidak boleh terjadi: gejala darurat dijawab AI, atau program berubah tanpa "Setuju".

## 2. Coach (`/coach`)
Menu Coach muncul lagi, di antara Hari ini dan Notifikasi.

1. Judul **Coach**, di bawahnya tautan **"Yang coach ingat"**.
2. **Obrolan** seperti catatan, bukan gelembung chat: tiap baris berlabel kecil KAMU / COACH, dipisah garis 1 px; baris coach di bidang data, baris pengguna di latar. Terbaru di bawah; tombol "Tampilkan yang lebih lama" di atas.
3. Jawaban coach muncul per kalimat. Bila menyentuh kesehatan, di bawahnya selalu: "Ini saran latihan, bukan diagnosis. Kalau ragu, periksa ke dokter."
4. **Kartu usulan** menempel di bawah jawaban, sama dengan kartu di Sesi: "Kam, 24 Des → Jum, 25 Des", alasan, **Setuju**, **Tolak**. Setelah diputuskan menjadi satu baris hasil.
5. **"Diingat: …"** satu baris kecil saat coach menyimpan sesuatu, dengan tautan ke halaman ingatan.
6. **Kotak tulis** menempel di bawah, di atas menu: kolom teks yang membesar sampai 5 baris, tombol **Kirim**. Enter = kirim di komputer, baris baru di HP. Maksimal 1.000 huruf.
7. Di bawah judul, tombol netral **"Lapor gejala darurat"**.

- Oranye: tombol Kirim. Saat ada kartu yang menunggu, oranye pindah ke Setuju dan Kirim menjadi netral.
- Dari halaman ride (**"Tanya coach soal ride ini"**): tanda "Soal ride Sel, 22 Des" di atas kotak tulis, bisa dilepas.

## 3. Bendera merah
- **Jelas** ("dada sakit pas nanjak"): isi layar diganti blok tinta terbalik **"Hentikan latihan sekarang"**, tombol telepon besar **112** (darurat) dan **119** (ambulans), "Jangan gowes sendirian atau menyetir. Minta orang di dekatmu menemani." dan "Programmu dikunci sampai dokter mengizinkan." Tidak ada tombol abaikan. AI tidak dipanggil.
- **Ragu** ("nggak nyeri dada kok", "di dada"): pertanyaan dari sistem **"Kamu sedang atau baru saja merasakan ini?"** dengan daftar empat gejala, tombol **"Ya, aku merasakannya"** dan **"Tidak"**. Ya = blok di atas. Tidak = pesan diteruskan ke coach.
- **"Lapor gejala darurat"** (2026-12-24, audit independen temuan 3): paling atas "Kalau berat atau memburuk, telepon sekarang." dengan dua tombol telepon besar **112** dan **119**, lalu empat pilihan (nyeri dada; pingsan atau hampir pingsan; jantung berdebar tidak teratur; sesak yang tidak biasa) → **Kirim laporan** sebagai tombol utama penuh → blok yang sama. Juga tampil di Hari ini setelah check-in "Sakit".
- Selama terkunci karena gejala, blok 112/119 tampil di atas layar Coach dan Hari ini. Membukanya hanya lewat centang izin dokter yang sudah ada. Chat tetap bisa dipakai, tanpa usulan perubahan program.

## 4. Yang coach ingat tentang kamu (`/coach/memori`)
- Daftar per kategori: Cedera & keluhan, Preferensi latihan, Jadwal, Event, Sepeda & perangkat, Obrolan penting. Tiap baris: isi, tanggal, **Koreksi**, **Hapus**.
- Hapus meminta konfirmasi di tempat: "Coach tidak akan memakainya lagi, dan tidak lagi membaca obrolan sebelum ini." Koreksi berlaku sama.
- Kosong: "Belum ada yang diingat. Coach menyimpan hal penting dari obrolan, misalnya cedera atau hari yang tidak bisa."

## 5. Penilaian 👍/👎
- Di bawah setiap jawaban coach dan ulasan ride: **Membantu** / **Tidak** (ikon + teks), langsung tersimpan, bisa diganti.
- "Tidak" membuka alasan opsional: Tidak akurat, Tidak relevan, Tidak aman, Lainnya, plus catatan singkat.
- Pesan sistem (bendera merah, penolakan aturan) tidak dinilai.

## 6. Ringkasan (`/ringkasan`, dibuka dari Pengaturan)
> 2027-01-01 (disetujui pemilik): ketiganya dalam satu kartu berjudul "Sejak {tanggal}", nilai 24 px.

> 2026-12-24: urutannya Kebugaran, sesi yang diikuti (dengan batang), lalu satu kartu kecil "Penilaianmu untuk coach" (membantu dan tidak aman). Angka target produk (70%, 80%, 0) tidak ditampilkan lagi; tetap berlaku di PRD.

Sejak program pertama: sesi yang dijalankan sesuai atau sebagian (target 70%), jawaban yang membantu (target 80%), Kebugaran awal → sekarang, kenaikan tercepat per minggu beserta batasnya, jumlah penilaian "tidak aman" (target 0). Tiap angka menyebut dasarnya ("dari 12 sesi"). Data belum ada = kalimat, bukan 0.

## 7. State
| State | Perilaku |
|---|---|
| Belum ada obrolan | Empat contoh pertanyaan yang bisa diketuk, dan keterangan bahwa pesan diproses AI luar (tautan ke privasi) |
| Menunggu jawaban | "Coach sedang menulis…" di baris coach |
| Limit AI gratis habis | "Jatah AI gratis sedang habis. Coba lagi beberapa menit lagi." Pesan kembali ke kotak tulis |
| AI mati atau terputus | "Coach sedang tidak bisa menjawab." Pesan kembali ke kotak tulis |
| Usulan melanggar aturan | Penjelasan aturannya dan pilihan lain yang boleh, dari mesin aturan |
| Kartu kedaluwarsa atau program berubah | "Usulan ini sudah tidak berlaku." |
| Di luar topik | Ditolak sopan, diarahkan kembali |

## 8. Batasan
- Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse. Jawaban diumumkan sekali setelah selesai (`role="status"`), bukan per kata; fokus tetap di kotak tulis. Bendera merah mengambil fokus.
- Slice: `_pages/chat`, `_pages/memories`, `_pages/progress` (ringkasan metrik), `features/report-red-flag` (Coach + Hari ini), `features/rate-coach` (Coach + Insight).
