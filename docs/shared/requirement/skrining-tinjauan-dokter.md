---
title: Bahan tinjauan dokter — kuesioner skrining kesehatan (OQ-09)
domain: shared
type: requirement
status: menunggu tinjauan dokter
---

# Bahan tinjauan dokter: kuesioner kesehatan PACEY

Untuk dokter peninjau. Perkiraan waktu: 15 menit. Terima kasih sudah membantu.

## 1. Tentang aplikasinya

PACEY menyusun program latihan sepeda mingguan untuk pesepeda rekreasi berusia 18 tahun ke atas di Indonesia. Pengguna menjawab enam pertanyaan ya/tidak sebelum program pertama disusun. PACEY bukan layanan medis dan tidak memberi diagnosis.

Latihannya 2 sampai 6 hari seminggu, sebagian besar santai (zona detak jantung 2), dengan sesi berat interval atau tempo yang dibatasi. Cuaca panas ikut dipertimbangkan.

## 2. Pertanyaan yang dipakai sekarang (versi 1, draf pemilik)

| # | Pertanyaan | Bila dijawab "ya" |
|---|---|---|
| 1 | Apakah kamu punya penyakit jantung atau tekanan darah tinggi? | Program dikunci + ditandai punya kondisi medis |
| 2 | Apakah kamu pernah merasakan nyeri dada? | Program dikunci |
| 3 | Apakah kamu pernah pusing sampai hilang keseimbangan, atau pingsan? | Program dikunci |
| 4 | Apakah kamu punya penyakit kronis lain, atau rutin minum obat? | Program dikunci + ditandai punya kondisi medis |
| 5 | Apakah kamu punya cedera tulang atau sendi? | Program dikunci |
| 6 | Apakah dokter pernah melarang atau membatasi olahragamu? | Program dikunci |

- **Program dikunci:** pengguna diminta berkonsultasi ke dokter. Program baru terbuka setelah ia mencentang "Saya sudah diizinkan dokter"; tidak ada surat yang diperiksa.
- **Ditandai punya kondisi medis:** saran makan dan minum selalu disertai anjuran bertanya ke dokter.
- **Gejala saat memakai aplikasi** (nyeri dada, pingsan, sesak berat): latihan dihentikan, nomor 112/119 ditampilkan, dan program dikunci dengan cara yang sama.

## 3. Yang kami tanyakan

Mohon jawab Ya / Tidak / Ubah, dengan catatan bila perlu.

| # | Pertanyaan | Jawaban | Catatan |
|---|---|---|---|
| A | Apakah keenam pertanyaan cukup untuk menyaring orang yang perlu ke dokter sebelum latihan sepeda? | | |
| B | Adakah pertanyaan yang harus ditambah? (misalnya kehamilan, operasi baru-baru ini, asma, diabetes, riwayat keluarga meninggal mendadak) | | |
| C | Pertanyaan 2 dan 3 memakai kata "pernah" tanpa batas waktu. Perlukah dibatasi, misalnya 12 bulan terakhir atau saat beraktivitas? | | |
| D | Apakah semua jawaban "ya" memang perlu mengunci program, termasuk obat rutin ringan dan cedera lama? | | |
| E | Apakah tekanan darah tinggi yang terkontrol perlu dibedakan dari penyakit jantung? | | |
| F | Apakah centang "sudah diizinkan dokter" cukup, atau perlu keterangan tambahan? | | |
| G | Perlukah pengguna mengisi ulang secara berkala? Setiap berapa lama? | | |
| H | Obat yang memengaruhi detak jantung (misalnya penyekat beta) membuat zona latihan kurang tepat. Perlukah ditanyakan khusus? | | |
| I | Apakah kalimatnya mudah dipahami orang awam? | | |

## 4. Persetujuan

| | |
|---|---|
| Nama dan nomor STR peninjau | |
| Tanggal | |
| Hasil | Disetujui / Disetujui dengan perubahan / Belum layak |
| Boleh disebut sebagai peninjau di aplikasi? | Ya / Tidak |

## 5. Setelah ditinjau (untuk pengembang)

Terapkan jawabannya di `src/_pages/onboarding/config/questions.ts` dan `server/rules/screening.ts`, naikkan `SCREENING_VERSION` menjadi "2" di keduanya, perbarui ujinya, lalu tutup OQ-09 di PRD dan R1-04 di checklist. Nama peninjau tidak ditulis di repo publik ini tanpa izinnya.
