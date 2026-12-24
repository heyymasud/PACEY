---
title: Audit UI/UX independen — mockup Grafit dibanding aplikasi
domain: shared
type: design-audit
---

# Audit UI/UX independen — PACEY

Tanggal: 24 Desember 2026, sekitar pukul 19.30. Yang diperiksa: aplikasi lokal dengan akun uji, terang dan gelap, lebar 375 px dan 1280 px. Pembandingnya mockup Grafit di kanvas pemilik. Tidak ada kode, token, atau mockup yang diubah.

> **Status perbaikan, 24 Desember 2026:** temuan 1 sampai 5, 7 sampai 18, dan bagian Hari ini di temuan 6 sudah dikerjakan di kode, sudah tayang di produksi (commit 782e438, 2026-12-24). Temuan 1 di layar pendek: tombolnya naik ke atas cakram, jadi terlihat utuh mulai 360 × 640; di 320 × 568 tertutup 5 px saat ada peringatan "Hati-hati". Tawaran "Sudah gowes?" di temuan 4 juga sudah dibuat. Isi di bawah ini adalah keadaan saat audit.

## Putusan singkat

**Tampilannya sudah sesuai mockup. Susunan Hari ini belum.**

- **Bahan dan warna: sangat dekat.** Kartu kaca, tombol timbul, cekungan data, bayangan, emas, dan grafit hampir sama dengan mockup. Keluhan "kurang terasa kaca/timbul" tidak lagi terlihat.
- **Coach dan Insight: dekat.** Bedanya kecil, dan beberapa justru lebih baik.
- **Hari ini: paling menyimpang.** Halamannya dua kali lebih panjang dari mockup (4.053 px banding 1.968 px). Di banyak ukuran HP, tombol utamanya tertutup navigasi.
- **Desktop: paling lemah.** Ada lubang kosong di Hari ini, dan sebagian besar layar lain menempel di kiri.

Tidak ada temuan Kritis. Ada 3 Tinggi, 8 Sedang, dan 7 Rendah.

## Temuan, urut dampak

| # | Layar | Masalah dan bukti | Akibat bagi pengguna | Saran | Tingkat |
|---|---|---|---|---|---|
| 1 | Hari ini, HP | Tombol "Lihat rencana ride" tertutup navigasi. Saat cuaca aman: 45% tertutup di 375 × 812, dan 100% di 360 × 740 serta 375 × 667. Saat "Hati-hati": 98% di 375 × 812. [Gambar](uiux-independen/tombol-tertutup.jpg) | Aksi utama tidak terlihat saat aplikasi dibuka, dan tampak seperti salah susun | Rapatkan kepala halaman dan strip minggu, atau jadikan putusan cuaca satu baris. Ukur di 360 × 740 | **Tinggi** |
| 2 | Hari ini, HP | Halaman 4.053 px, sekitar 5 layar. Cuaca, minggu, rencana, lima ride, dan dua tren semuanya terbuka. "HR target 134–152 bpm" mengulang "detak 134–152" di atasnya. Kemajuan minggu muncul tiga kali: strip, "1 dari 4", dan daftar rencana | Kesan "hanya tulisan" muncul lagi begitu digulir. Kebugaran, yang di mockup ada di tengah, kini paling bawah | Sisakan sesi, badan, minggu ringkas, kebugaran, dan satu ride. Lipat atau pindahkan rencana lengkap, ride lama, dan rincian cuaca | **Tinggi** |
| 3 | Lapor gejala darurat | "Kirim laporan" memakai tombol biasa yang kecil, sama seperti "Sync sekarang", juga setelah gejala dicentang. 112 dan 119 hanya tautan kecil di dalam kalimat. [Gambar](uiux-independen/darurat.jpg) | Orang yang panik tidak melihat langkah utamanya | Jadikan "Kirim laporan" tombol utama penuh, dan pakai dua tombol telepon besar seperti di blok bendera merah | **Tinggi** |
| 4 | Hari ini, setelah jam ride | Pukul 19.30 masih tertulis "Tempo 16.00–16.40", "Lihat rencana ride", dan tebal: "Hujan sedang: tunda sampai reda" untuk jam 16.00. [Gambar](uiux-independen/cuaca-lewat.jpg) | Sarannya basi dan membingungkan: jamnya sudah lewat | Sembunyikan saran cuaca yang sudah lewat. Tawarkan "Sudah gowes?" atau "Pindah ke besok" | Sedang |
| 5 | Hari ini, cuaca tunda (data tiruan) | Peringatannya terpecah dua: usulan jam di atas tanpa ikon bahaya, lalu "Jangan berangkat" setelah strip minggu. Di mockup semuanya satu kartu. [Gambar](uiux-independen/keadaan-terang.jpg) | Kartu pertama terbaca seperti info jadwal, bukan larangan | Gabungkan seperti mockup: ikon jingga, "Jangan berangkat jam 16.00", jam baru, lalu tombol | Sedang |
| 6 | Hari ini, desktop | Ruang kosong sekitar 370 px di kolom kiri, antara "HR target" dan "Rencana minggu ini". [Gambar](uiux-independen/desktop.jpg) | Seperti ada bagian yang gagal dimuat | Biarkan tiap kolom mengalir sendiri, jangan menyamakan tinggi baris | Sedang |
| 7 | Desktop, layar lain | Coach, Notifikasi, Laporan, Ringkasan, Stok, Yang coach ingat, dan Pengaturan hanya selebar sekitar 560 px dan menempel di kiri. Sekitar sepertiga layar di kanan kosong. [Gambar](uiux-independen/desktop-lain.jpg) | Terasa seperti tampilan HP yang ditempel, dan lebarnya melompat saat pindah dari Hari ini | Pusatkan kolom baca di ruang yang tersisa, dengan aturan yang sama di semua layar | Sedang |
| 8 | Semua layar, teks 200% | Isi naik dari 16 ke 32 px, tetapi judul layar hanya 36 ke 37,5 px, nama sesi 40 ke 41 px, dan label navigasi tetap 13 px. [Gambar](uiux-independen/teks-200.jpg) | Orang yang butuh huruf besar tidak mendapat navigasi yang lebih besar, dan judul hampir setara isi | Biarkan judul ikut membesar dengan batas wajar. Perbesar label navigasi, atau tampilkan ikon lebih besar | Sedang |
| 9 | Semua layar HP, keyboard | Fokus Tab bisa berhenti di balik navigasi, misalnya "Ubah Profil" di Pengaturan dan tiga tempat di Hari ini. [Gambar](uiux-independen/darurat.jpg) (kanan) | Pengguna keyboard kehilangan posisi | Beri jarak gulir bawah (`scroll-padding-bottom`) setinggi navigasi | Sedang |
| 10 | Coach saat digulir | Teks pesan muncul di celah antara kotak tulis dan navigasi, lalu lagi di bawahnya. Tombol "Ke terbaru" menutup jam dan sebagian pesan pengguna. [Gambar](uiux-independen/coach-tembus.jpg) | Bagian bawah layar ramai dan terasa kurang rapi | Beri lapisan pudar di belakang kotak tulis sampai tepi bawah. Taruh "Ke terbaru" di tengah atau beri ruang | Sedang |
| 11 | Galat tak terduga | Saat tampilan gagal total, muncul halaman putih berbahasa Inggris "This page couldn't load". Dipicu dengan data tiruan yang tidak sah. `error.tsx` dan `global-error.tsx` memang tidak ada | Pengguna merasa keluar dari PACEY tanpa petunjuk | Buat halaman galat bergaya Grafit dengan "Coba lagi" dan "Ke Hari ini" | Sedang |
| 12 | Rencana minggu ini | Awal nama sesi berbeda di tiap baris (134 sampai 144 px). "Endurance santai" dan "Ride panjang" patah dua baris, dan "Selesai" menumpuk di atas durasinya. [Gambar](uiux-independen/rencana.jpg) | Daftar sulit dipindai; bagian ini paling tidak rapi di aplikasi | Pakai kolom tetap: hari, nama, durasi. Singkat "Sel, 22 Des" menjadi "Sel 22" | Rendah |
| 13 | Semua angka | Angka 1 berkaki lebar, seperti huruf mesin tik, di "1 dari 4", "16,7 → 21", dan "112". Mockup memakai angka 1 ramping. [Gambar](uiux-independen/rencana.jpg) (tengah dan kanan) | Angka besar terlihat dari huruf yang berbeda | Pakai angka berlebar sama hanya di kolom data; teks dan angka besar pakai angka biasa | Rendah |
| 14 | Kalimat berisi tautan | Baris dengan tautan 112, 119, "Coach", "Data yang dikirim", dan TKPI lebih renggang dari baris lain, dan titiknya terpisah: "119 ." | Paragraf terlihat patah, terutama di pesan keselamatan | Perbesar area sentuh tanpa mengubah tinggi baris | Rendah |
| 15 | Istilah | Tercampur: "HR istirahat", "HR target", "detak", "Detak rata-rata", dan "Detak jantung". Juga "ulasan" dan "analisa", "sinkron" dan "Sync" | Pemula harus menebak bahwa artinya sama | Pakai "detak" seperti mockup, "ulasan", dan "sinkron" | Rendah |
| 16 | Formulir | Kotak centang masih kotak bawaan browser. Mockup memakai kotak membulat yang cekung. [Gambar](uiux-independen/keadaan-gelap.jpg) | Satu-satunya komponen yang tidak ikut bahan Grafit | Samakan dengan mockup | Rendah |
| 17 | Navigasi HP | "Pengaturan" aktif hanya punya sisa sekitar 5 px di kiri dan kanan, di ujung lengkungan | Tulisannya terlihat sesak | Ganti label menjadi "Atur", atau lebarkan tombol itu | Rendah |
| 18 | Keadaan kosong dan jeda | Coach kosong: kotak tulis menggantung di tengah layar, jauh dari navigasi. Program dijeda: pesan yang sama tampil di dua kartu berurutan | Terasa belum selesai | Tempelkan kotak tulis di bawah. Gabungkan dua kartu jeda | Rendah |

## Kecocokan per layar bermockup

| Layar | Kecocokan | Merugikan | Netral | Lebih baik dari mockup |
|---|---|---|---|---|
| **Hari ini** ([gambar](uiux-independen/hari-ini.jpg)) | Bahan sangat dekat, susunan jauh | Panjang halaman, tombol tertutup, kebugaran turun ke bawah | Tanpa lingkaran inisial. Blok cakram dibagi rata. Cakram 200 px, di mockup 280 px: kesannya berkurang, tetapi ruangnya memang sempit | Jarak antarkata lebih mudah dibaca. Rasa latihan ditulis dengan kata-kata |
| **Coach** ([gambar](uiux-independen/coach.jpg)) | Sangat dekat | Teks tembus saat digulir | Judul lebih besar | "Darurat" menggantikan ikon kalender. Nama hari menempel di atas |
| **Insight** ([gambar](uiux-independen/insight.jpg)) | Sangat dekat | Tidak ada yang berarti | Kata coach lebih panjang, urutan angka berubah | Angka detak tidak menimpa grafik. Batas zona lebih tepat (115) |
| **Perhatian** ([gambar](uiux-independen/keadaan-terang.jpg)) | Dekat, tetapi lebih datar | Judul hanya "Perhatian". Mockup langsung memberi perintah: "jalani lebih ringan". Kotak "Tempo → Endurance" menjadi kalimat | Strip minggu tetap ada | — |
| **Cuaca tunda** ([gambar](uiux-independen/keadaan-terang.jpg)) | Berbeda | Temuan 5 | — | — |
| **Istirahat** ([gambar](uiux-independen/keadaan-gelap.jpg)) | Dekat | Judul peringatan lebih kecil. Cakram turun ke balik navigasi | Tombol tidak selebar kartu | Alasan istirahat lebih lengkap |
| **Terkunci dan bendera merah** ([gambar](uiux-independen/keadaan-gelap.jpg)) | Sangat dekat | Kotak centang | Ikon di samping judul, gembok jingga | Lebih ringkas, jadi nomor telepon lebih cepat terlihat |
| **Desktop** ([gambar](uiux-independen/desktop.jpg)) | Setengah | Temuan 6 | Isi lebih lebar dari mockup | — |

Di mode gelap, Zona 3 berwarna jingga, bukan emas. Ini sesuai mockup "keadaan penting" yang lebih baru, dan membuat blok latihan tidak terlihat seperti tombol. **Jangan dikembalikan ke emas.**

Bahan yang diukur di Insight: sudut kartu 28 px (mockup 30), lebar kartu sama 350 px, bayangan kartu timbul hampir sama persis. Kartu isi tidak lagi memakai blur sungguhan. Di atas latar yang halus, bedanya tidak terlihat, jadi ini penghematan yang tepat.

## Layar tanpa mockup

| Layar | Penilaian |
|---|---|
| Sesi | Terbaik di kelompok ini. Garis waktu makan dan minum jelas dan berkarakter |
| Laporan, Ringkasan | Selaras dan tenang. Angka 1 di Ringkasan paling mengganggu di sini |
| Notifikasi | Selaras. Kartunya tinggi, sehingga daftar cepat panjang |
| Pengaturan, Yang coach ingat | Rapi dan konsisten |
| Stok fueling | Selaras. Kolom "Cari" terlihat seperti kotak kosong besar. Ikon mata dicoret di setiap makanan bisa dikira "sudah disembunyikan" |
| Masuk | Kesan pertama kuat. Di laptop 1280 × 720, tautan di bawah tombol perlu digulir |
| Onboarding (langkah 5), Privasi, 404 | Selaras, tanpa temuan berarti |

## Yang sudah bagus, jangan diubah

- Bahan kaca, timbul, dan cekung dipakai konsisten menurut fungsinya.
- Blok bendera merah: serius, jelas, dan sama kuat di terang dan gelap.
- Cakram sesi sebagai gambar khas PACEY.
- Grafik detak berwarna zona, selalu disertai nama dan angka.
- Coach: hari menempel di atas, jam di setiap pesan, dan kiri–kanan yang jelas. Kebingungan "chat lama atau baru" sudah teratasi.
- Pesan gagal dimuat seragam dan selalu punya "Coba lagi".

## Hasil ukur aksesibilitas

| Hal | Hasil |
|---|---|
| Kontras teks | Lolos AA di 14 layar, terang dan gelap, diukur dari piksel. Terendah 4,56 : 1. Nilai lebih rendah hanya muncul pada teks yang sedang lewat di balik navigasi atau kotak tulis |
| Target sentuh | Tidak ada tautan atau tombol di bawah 44 px. Kotak centang 20–24 px berada di dalam baris yang bisa ditekan |
| Lebar 320 px dan teks 200% | Tidak ada halaman yang bergeser ke samping. Ukuran judul dan navigasi: temuan 8 |
| Fokus keyboard | Garis fokus selalu ada. Sebagian tertutup: temuan 9 |
| Kursor dan hover | Kursor tangan benar di 5 layar. Enam contoh tombol, tautan, dan baris yang diuji semuanya bereaksi |
| Gerak dikurangi | Tidak ada animasi berjalan di Hari ini dan Coach |

## Klaim pembuat yang diperiksa

Catatan pembuat dibaca setelah penilaian di atas dibentuk.

| Klaim | Hasil |
|---|---|
| Tombol utama terlihat tanpa menggulir di 375 × 812, termasuk saat cuaca aman | **Tidak benar sekarang.** 45% tertutup saat cuaca aman |
| Kontras teks minimal 4,5 : 1 | Benar pada layar yang diukur |
| Tidak ada target sentuh di bawah 44 px | Benar |
| Gerak berhenti saat dikurangi | Benar |
| Label navigasi tidak patah di teks 200% | Benar, tetapi karena labelnya tidak ikut membesar |
| Coach disamakan dengan mockup | Benar |

## Yang tidak bisa dipastikan

- HP sungguhan: kelancaran kaca, keterbacaan di bawah matahari, ruang yang dipakai bilah browser, dan pembaca layar.
- Produksi: hanya halaman Masuk yang dibuka. Berkas gayanya tidak identik dengan lokal. Contoh perbedaan yang dilihat hanya kelas tambahan di lokal, tetapi berkasnya tidak diperiksa seluruhnya. Layar di balik login tidak dibuka.
- **Data tiruan:** cuaca aman, hati-hati, dan tunda, Perhatian, galat, dan memuat dibuat dengan mengubah jawaban server di browser. Lelah, terkunci, jeda, dan kosong berasal dari akun uji.
- Saat server gagal, layar menulis "Periksa koneksi". Uji ini memakai jawaban kosong, jadi pesan untuk galat server sungguhan belum pasti.
- Onboarding selain langkah 5 dan jawaban AI sungguhan tidak diuji.
- Navigasi di tengah gambar panjang dan garis potong di cahaya latar adalah efek alat tangkap, bukan cacat.

## Urutan perbaikan yang disarankan

1. **Layar pertama Hari ini:** tombol utama selalu terlihat, cuaca lewat disembunyikan, dan kartu tunda disatukan (1, 4, 5).
2. **Formulir darurat:** kecil pekerjaannya, besar artinya (3).
3. **Pendekkan Hari ini** dan rapikan daftar rencana (2, 12). Perlu brief yang disetujui pemilik karena mengubah susunan.
4. **Desktop:** lubang kolom dan posisi isi (6, 7).
5. **Aksesibilitas dan galat:** teks besar, fokus, halaman galat (8, 9, 11).
6. **Pemolesan:** Coach saat digulir, angka 1, jarak tautan, istilah, kotak centang, label navigasi, keadaan kosong (10, 13–18).
