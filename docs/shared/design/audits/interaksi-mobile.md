# Audit rasa premium: interaksi seperti aplikasi HP

Method: dual-agent (A: tinjauan desain · B: detektor dan bukti browser). 2026-12-26, `/impeccable critique` atas semua layar `src/_pages/`, 375 dan 1280 px, terang dan gelap, data uji lokal. Onboarding, persetujuan, dan undangan dinilai dari kode. Arah perbaikan: [brief interaksi-mobile](../briefs/interaksi-mobile.md).

## Putusan

Isinya khas PACEY (dial, grafik zona, garis waktu makan, strip minggu). Cara berinteraksinya yang generik: teks muncul di sela halaman, formulir mendorong isi ke bawah, dan kata bergaris bawah berperan sebagai tombol. Tema Grafit tidak perlu diubah.

| # | Heuristik | Nilai | Masalah utama |
|---|---|---|---|
| 1 | Status sistem | 2 | Hasil aksi muncul di lima tempat berbeda; sinkron mengaku selesai setelah 8 detik tetap |
| 2 | Bahasa dunia nyata | 3 | Masih ada istilah "Taper", "fueling", "water station" |
| 3 | Kendali | 2 | Keluar langsung berjalan; isian belum disimpan hilang diam-diam |
| 4 | Konsistensi | 2 | Satu kartu mencampur tautan "Ubah" dan baris berpanah |
| 5 | Pencegahan salah | 3 | Pagar keselamatan kuat |
| 6 | Mengenali | 3 | Event, Stok, Ringkasan tersembunyi di Pengaturan |
| 7 | Efisiensi | 2 | Sasaran kecil di dalam baris besar |
| 8 | Estetika | 2 | Paragraf panjang, kartu berbobot sama |
| 9 | Pemulihan galat | 3 | Banyak galat tanpa "Coba lagi" |
| 10 | Bantuan | 3 | "?" menggeser isi |
| | **Total** | **25/40** | Cukup |

Bukti otomatis: detektor CLI 0 temuan; 0 luapan mendatar; 0 sasaran di bawah 44 px; 0 kontras teks di bawah 4,5:1; 0 galat konsol. Temuan detektor di browser (`gpt-thin-border-wide-shadow` pada kaca, `overused-font`) adalah gaya Grafit yang sudah disetujui. Artinya kesan murahan bukan cacat teknis, melainkan pola interaksi.

## Temuan dan keputusan

| Layar | Temuan | Tingkat |
|---|---|---|
| Semua | Tidak ada satu lapisan kabar; tiap layar punya pemberitahuannya sendiri | P1 |
| Semua | Formulir dan konfirmasi terbuka di tempat (Pengaturan, Sesi, Event, Ingatan, Stok, Admin) | P1 |
| Semua | Tombol `teks` bergaris bawah untuk aksi, termasuk aksi berbahaya | P1 |
| Hari ini | Bilah kemajuan berisi beban, bukan sesi: "3 dari 5" tampak 15% | P1 |
| Hari ini | Sinkron berkata "sudah diperbarui" dari hitungan waktu, bukan dari data | P1 |
| Hari ini | Cuaca berupa paragraf; kaki layar berupa teks dan tombol lepas | P2 |
| Hari ini | "Sakit" membentangkan pertanyaan dan formulir di tempat | P2 |
| Pengaturan | Hanya kata "Ubah" yang bisa ditekan; Keluar, privasi, hapus akun berserakan | P1 |
| Pengaturan, Event | Pemilih file bawaan browser, "Choose File" berbahasa Inggris | P1 |
| Sesi | Geser dan Ganti membuka formulir di dasar halaman | P1 |
| Insight | Hasil RPE dan nilai coach berupa teks; dampak program teks lepas | P2 |
| Coach | Menunggu jawaban hanya teks; contoh pertanyaan garis polos | P2 |
| Event | Formulir menggantikan isi; batal berupa tautan; layar kosong langsung formulir | P1/P2 |
| Stok | Toast sendiri dengan gaya sendiri; tambah bahan di tempat | P1/P2 |
| Ingatan | Tiga lapis "Ubah" di tempat; satu kartu per satu ingatan | P1/P2 |
| Admin | Tautan "Nonaktifkan" per orang, "Tersalin." di sebelah tombol | P2 |
| Progres | Tujuh gembok dengan kalimat; "Ubah avatar" di dasar | P2 |
| Notifikasi | Fitur yang tidak tersedia menempati kartu teratas | P2 |
| Masuk | Tiga tautan bergaris bawah bertumpuk | P2 |
| Onboarding | Menunggu program sampai satu menit dengan satu baris teks | P1 |
| Semua | Kerangka memuat berupa lempeng kosong; keadaan kosong satu kalimat abu | P2 |

Yang tidak ada di brief lalu ditambahkan ke sana: toast di atas dialog, pilihan yang langsung tersimpan, "tersimpan tapi gagal dimuat ulang", pemilih file, dan sinkron yang jujur.

## Yang dipertahankan

Dial dan kalimat "rasa", tingkat peringatan keselamatan (ikon + kata + warna), serta pengelolaan fokus.

Questions skipped: arah sudah diserahkan pemilik ("langsung kerjakan").

## Sesudah: `/impeccable audit` (2026-12-26)

Dijalankan pada build produksi lokal, data uji lokal.

| Dimensi | Nilai | Bukti |
|---|---|---|
| Aksesibilitas | 4/4 | 132 pemeriksaan (14 layar beserta lembarnya, 375 dan 1280 px, dua mode): nama kontrol, id ganda, kontras 4,5:1. Fokus masuk, terkurung, dan kembali ke pemicunya |
| Performa | 3/4 | `<dialog>` dan CSS saja, tanpa pustaka baru; gerak hanya `transform` dan `opacity`. Belum diukur di HP sungguhan |
| Tema | 4/4 | Warna hanya dari `tokens.css`; dua mode diperiksa |
| Responsif | 4/4 | 320 px dengan teks 200%, 375, 375×560, 740×360 rebah, 1280 px: tanpa geser samping |
| Keutuhan | 4/4 | Detektor: 1 temuan (titik memantul saat coach menulis), sudah diganti denyut |
| **Total** | **19/20** | Tidak ada temuan P0 atau P1 |

Sisa P3: halaman Kebijakan privasi masih teks panjang (isi hukum, sengaja tidak diubah). Belum dicoba: HP sungguhan (tombol kembali Android, papan ketik iOS, Samsung Internet).
