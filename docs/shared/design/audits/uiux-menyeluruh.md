---
title: Audit UI/UX menyeluruh — semua layar PACEY
domain: shared
type: design-audit
---

Method: dual-agent (A: penilaian desain dari layar dan kode · B: detektor impeccable dan pengukuran)

# Audit UI/UX menyeluruh — PACEY

Tanggal: 2026-12-24. Diperiksa: build produksi lokal, akun uji `@uiux.local` (27 ride, 310 pesan coach), 375 px dan 1280 px, terang dan gelap, kursor dan hover. Ukuran utama: pesepeda pemula.

**Kesimpulan:** keluhan "kaku, seperti hanya tulisan" benar dan terukur. Aplikasinya terbaca, aman, dan bahasanya baik, tetapi hampir semua informasi disampaikan sebagai kalimat di dalam kotak bergaris yang bentuknya sama. Nilai heuristik Nielsen: **24 dari 40 (cukup)**.

Tingkat: **P1** = mengganggu tugas utama atau keselamatan · **P2** = mengurangi mutu yang terasa · **P3** = pemolesan.

Tampilan sekarang (akun uji): [Hari ini](uiux-menyeluruh/kini-hari-ini.jpg) · [Coach](uiux-menyeluruh/kini-coach.jpg) · [Insight](uiux-menyeluruh/kini-insight.jpg)

## Lima masalah terbesar

### 1. Hampir tidak ada yang digambar, dan tidak ada warna (P1)
- 9 dari 12 halaman yang diukur tidak punya satu pun elemen berwarna. Tiga sisanya punya tepat satu tombol oranye.
- Grafik data hanya terlihat di Hari ini. Laporan mingguan dan Ringkasan tidak punya grafik. Grafik zona di Insight, visual terbaik aplikasi, tersembunyi di balik "Detail" (`src/_pages/insight/ui/RideDetails.tsx:29`).
- Susunan latihan ditulis: "Inti: 2 × 10 menit di Zona 3" (`src/entities/training-day/ui/SessionFacts.tsx:34`).
- **Dampak:** pemula harus membaca dan membayangkan sendiri. Halaman terasa seperti formulir.
- **Usulan:** satu gambar khas, yaitu **profil sesi** (pemanasan, inti, pendinginan), dipakai ulang di Hari ini, Sesi, minggu, Insight, dan kartu coach. Zona mendapat warna, selalu bersama angka dan nama.

### 2. Coach kehilangan waktu dan posisi (P1)
- `createdAt` sudah dikirim server, tetapi tidak diteruskan ke tampilan (`src/_pages/chat/ui/ChatView.tsx:93-94`). Tidak ada satu pun penanda waktu.
- Menekan "Tampilkan yang lebih lama" menggeser pesan yang sedang dibaca 4.481 px, sekitar 5,5 layar.
- Rincian dan usulan ada di bagian [Coach](#coach-dan-riwayat-panjang).

### 3. Peringatan "jangan berangkat" kalah dari perintah latihan (P1, keselamatan)
- Hari ini menulis "Tempo 40 menit" paling besar. "Hujan deras: tunda sampai reda." ada di layar kedua, di akhir panel cuaca (`src/entities/weather/ui/WeatherPanel.tsx`).
- Di panel yang sama tertulis "Hujan sedang", jadi dua kalimat saling bertentangan: "Hujan Sedang" dari BMKG sengaja dimasukkan ke kelompok lebat supaya aman (`server/weather/bmkg.ts:29-32`), tetapi sarannya tetap berbunyi "Hujan deras" (`server/rules/weather.ts:137`). Aturannya benar; kalimatnya yang harus diganti, misalnya "Hujan sedang: tunda sampai reda."
- **Usulan:** satu putusan di bidang utama, tepat di dekat sesi: "Bisa jalan jam 16.00" atau "Tunda: hujan deras". Bila tunda, tombol utamanya menjadi pilihan jam atau hari lain.

### 4. Tidak ada rasa berhasil (P1)
- Ride selesai, check-in, minggu penuh, dan program baru tampil sama datarnya. Animasi yang ada hanya tombol turun 1 px (`src/shared/ui/Button.tsx:28`); animasi CSS: nol.
- Di Insight, tulisan terbesar adalah tanggal, bukan hasilnya (`src/_pages/insight/ui/InsightView.tsx:68`).
- **Usulan:** hasil menjadi tulisan terbesar, grafik ride tergambar sekali (300–600 ms), dan minggu terisi "1 dari 4 sesi". Dengan `prefers-reduced-motion`, langsung tampil jadi. Tidak ada perayaan saat ada peringatan lelah atau gejala. XP, lencana, dan misi tetap di R1.

### 5. Semua hal punya bobot yang sama, dan halamannya panjang (P2)
- Hari ini 3,9 layar dan 258 kata; saat badan lelah justru bertambah menjadi 4,2 layar dan 282 kata.
- Sesi, cuaca, minggu, tren, dan riwayat memakai kotak, garis, dan jarak yang sama. Empat dari delapan uji beban kognitif gagal: fokus tunggal, hierarki, ingatan kerja, dan pengungkapan bertahap.
- **Usulan:** tiga tingkat permukaan (utama, biasa, tenang). Tren dan riwayat pindah ke halaman sendiri atau dilipat, sehingga Hari ini menjawab "apa, kapan, aman tidak" di layar pertama.

## Yang sudah baik dan harus dipertahankan
- Nama sesi, durasi, dan target detak terbaca dalam lima detik.
- Kontras lolos AA di semua halaman yang diukur, terang dan gelap (terendah 6,28 banding 1). Tidak ada target sentuh di bawah 44 px dan tidak ada halaman yang bergeser ke samping di 320 px.
- Keadaan bendera merah jelas dan serius, dengan 112/119.
- Kalimatnya manusiawi. Kegagalan selalu punya "Coba lagi".
- Kursor tangan muncul di semua yang bisa diklik.

## Temuan per halaman

| Halaman | 5 detik pertama | Temuan | Tingkat | Usulan |
|---|---|---|---|---|
| **Masuk** | Jelas untuk masuk, tetapi bisa aplikasi apa saja | Tidak ada kesan sepeda atau alasan memakai | P2 | Satu gambar khas PACEY dan satu kalimat manfaat |
| **Onboarding** | Terasa mengisi formulir | "Tentang kamu" setinggi 2.055 px | P2 | Pecah jadi dua langkah |
| | | Pilihan bahasa hanya punya satu isi (`WelcomeStep.tsx:16`) | P3 | Hapus sampai ada bahasa kedua |
| | | Program pertama tampil sebagai daftar (`ProgramStep.tsx:41`) | P2 | Jadikan momen pembuka: minggu pertama tergambar |
| | | Skrining berisiko: "LANJUT" oranye lebih kuat dari pesan terkunci, "Buka program" dicoret | P1 | Pesan terkunci paling menonjol; tombol nonaktif diberi alasan, bukan coretan |
| **Hari ini** | Sesinya jelas, keamanannya tidak | Putusan cuaca di layar kedua (masalah 3) | P1 | Satu putusan di bidang utama |
| | | Minggu berupa tujuh baris teks (`WeekPlan.tsx:29-37`) | P2 | Tujuh batang menurut durasi |
| | | Tren tanpa skala, rentang normal, atau titik hari ini (`TrendPanel.tsx:18-21`); "-5% naik dari -15%" membingungkan | P2 | Kalimat arti dulu ("mulai segar"), lalu grafik dengan pita normal |
| **Hari ini, lelah** | Ada peringatan, alasannya tidak terlihat | Tidur dan detak tidak dibandingkan dengan biasanya | P2 | Tunjukkan posisi hari ini terhadap rentang biasa |
| | | "Tetap jalankan sesi asli" satu-satunya tombol, jadi tampak disarankan | P1 | Tombol utama "Ikuti versi ringan"; yang asli menjadi tautan |
| **Hari ini, dijeda atau terkunci** | Jelas | "Program dijeda" tertulis dua kali | P3 | Satu kali, ditambah kapan dan cara lanjut |
| **Hari ini, kosong** | Sepi | Bagian kosong tetap memakan tempat | P2 | Sembunyikan; tampilkan contoh hasil setelah ride pertama |
| **Sesi** | Angkanya terbaca, rasanya tidak | Pemula tidak tahu rasa "Tempo" | P1 | "Napas mulai berat, masih bisa ngobrol pendek" |
| | | Jadwal makan berupa teks di bawah cuaca (`FuelingPlan.tsx:9-25`); label 12 px hilang di jalan | P2 | Garis waktu ride: kapan minum, kapan makan |
| | | Garis atas panel cuaca hilang (`SessionView.tsx:58`) | P3 | Perbaiki bersama permukaan baru |
| **Insight** | Yang terbaca pertama tanggal | Hasil kalah besar, grafik tersembunyi (masalah 1 dan 4) | P1 | Hasil paling besar, rencana banding kenyataan langsung terlihat |
| **Coach** | Tidak tahu mana yang baru | Lihat bagian Coach | P1 | Lihat bagian Coach |
| **Yang coach ingat** | Jelas | Koreksi dan Hapus di setiap baris lebih ramai dari isinya (`MemoryRow.tsx:57-62`) | P3 | Tindakan muncul setelah baris dibuka |
| **Stok fueling** | Daftar panjang | Tanpa gambar dan tanpa jalan kembali | P2 | Yang sering dipakai tampil sebagai pilihan bergambar; tambah "Kembali" |
| **Laporan mingguan** | Dua angka lalu paragraf | Tidak ada gambar minggu (`WeeklyReportView.tsx:25-35`) | P2 | Minggu tergambar, satu keberhasilan utama, satu fokus minggu depan |
| **Ringkasan** | Tidak jelas untuk siapa | Berisi ukuran produk ("Dinilai tidak aman 0"), bukan kemajuan pesepeda (`MetricsView.tsx:40`) | P2 | Pindahkan ukuran produk ke area pemilik; halaman ini untuk kemajuan |
| **Notifikasi** | Tombol izin mengalahkan kabar terbaru | Semua jenis tampak sama, tanpa kelompok hari (`NotificationsView.tsx:15-21`) | P2 | Ikon per jenis, kelompok Hari ini dan Kemarin, ajakan izin diperkecil |
| **Pengaturan** | Jelas | Bahasa dan Nada membuka pilihan yang belum ada (`SettingsList.tsx:99-100`); tidak dikelompokkan | P3 | Kelompokkan; tampilkan yang belum ada sebagai keterangan |
| **Privasi** | Dinding teks | 11,2 layar, 1.402 kata, tanpa daftar isi | P3 | Ringkasan lima baris dan daftar isi |
| **Halaman 404** | Rute salah menampilkan halaman putih berbahasa Inggris bawaan Next.js | Keluar dari aplikasi | P2 | Halaman Indonesia dengan jalan ke Hari ini |
| **Memuat** | Kotak kosong diam | Tidak terasa bekerja | P3 | Kerangka yang mirip isi akhirnya |

**Desktop:** isi yang sama direntangkan, sisi kanan kosong. Usulan P3: dua kolom di Hari ini dan Insight. **Mode gelap:** terbaca, dengan masalah hierarki yang sama. **Hover:** semua yang diuji punya kursor yang benar; pada navigasi perubahannya hanya warna teks yang menggelap (P3).

## Alur antarhalaman

| Alur | Temuan | Tingkat | Usulan |
|---|---|---|---|
| Notifikasi → Insight | Sampai di halaman yang benar, tetapi Insight tidak menandai tab mana pun dan tautan kembalinya ke Hari ini | P2 | Kembali ke asal; tab induk tetap menyala |
| Hari ini → Sesi | Sesi mengulang sebagian besar isi Hari ini | P2 | Hari ini memberi keputusan, Sesi memberi panduan saat ride |
| Insight → Coach | Konteks ride terbawa | Baik | Tampilkan sebagai kartu ride kecil |
| Semua halaman dalam | Sesi, Insight, Laporan, Ringkasan, dan Stok tidak punya tab aktif | P2 | Tetapkan tab induk per rute |

## Coach dan riwayat panjang

Diukur dengan 310 pesan di 375 px:

| Hal | Hasil |
|---|---|
| Penanda waktu | 0 |
| Saat dibuka | Di pesan terbaru dalam sekitar 0,8 detik, 30 pesan. Ini sudah benar |
| Sampai ke awal | 10 kali ketuk |
| Panjang setelah semua terbuka | 46.545 px, 57 layar, 312 tombol di dalam daftar |
| Setelah memuat yang lama | Pesan yang dibaca bergeser 4.481 px |
| Pindah ke Hari ini lalu kembali | Riwayat yang sudah dimuat dan posisinya hilang |
| Tombol ke pesan terbaru | Tidak ada |
| "Lapor gejala darurat" | Di paling atas daftar, padahal halaman dibuka di bawah (**P1, keselamatan**) |

**Penyebab "bingung mana yang baru":** tidak ada jam atau tanggal, dan pesan pengguna serta coach sama-sama rata kiri dengan bentuk yang sama (`MessageRow.tsx:15-16`).

### Yang didukung API sekarang
`GET /api/chat/messages?before=<id>` mengirim 30 pesan ke belakang beserta `createdAt` dan `hasMore`. Belum ada pencarian, lompat ke tanggal, atau memuat ke depan.

### Pilihan untuk riwayat panjang

| Pilihan | Kelebihan | Kekurangan | API baru |
|---|---|---|---|
| **1. Satu obrolan, memuat sendiri saat digulir ke atas** | Paling akrab; coach tetap terasa satu orang | Mencari hal lama masih lama | Tidak |
| 2. Dikelompokkan per hari | Mudah kembali ke hari tertentu | Obrolan yang lewat tengah malam terpotong; satu ketukan tambahan | Ya |
| 3. Dikelompokkan per topik | Rapi untuk pengguna berat | Pemula harus mengarsipkan sendiri; konteks coach terpecah | Ya, besar |
| 4. Pencarian | Paling cepat untuk hal tertentu | Tidak menolong orientasi sehari-hari | Ya |

**Rekomendasi: pilihan 1** (disetujui pemilik 2026-12-24), dengan:
1. Pemisah hari yang menempel di atas saat digulir ("Hari ini", "Rabu, 23 Desember") dan jam di setiap pesan.
2. Pengguna di kanan, coach di kiri dengan identitasnya.
3. Posisi baca tetap saat pesan lama masuk, dan bertahan setelah pindah halaman.
4. Tombol "Ke terbaru" yang muncul saat menjauh dari bawah.
5. Membantu/Tidak hanya menonjol di jawaban terakhir.
6. "Lapor gejala darurat" selalu terjangkau, misalnya di kepala halaman yang menempel.

Tahap berikutnya, bila riwayat makin panjang: lompat ke tanggal, lalu pencarian. Keduanya butuh tambahan API.

## Arah visual
Empat arah dibuat sebagai mockup Hari ini, Insight, dan Coach dengan data contoh yang sama: [A](uiux-menyeluruh/arah-a.jpg) · [B](uiux-menyeluruh/arah-b.jpg) · [C](uiux-menyeluruh/arah-c.jpg) · [D](uiux-menyeluruh/arah-d.jpg) · [kanvas](https://claude.ai/artifact/QtmzGja3St69Zj9ZTzQHa3) (privat, hanya pemilik)

| Arah | Gagasan | Risiko jujur |
|---|---|---|
| **A. Langit Jam Gowes** | Layar atas adalah langit pada jam ride; di Insight, detak jantungmu menjadi punggung bukit | Gambarnya memakan tempat, jadi putusan ada di bawahnya; perlu ilustrasi untuk tiap cuaca |
| **B. Profil Etape** | Profil sesi menjadi gambar utama, dan warna layar mengikuti zona hari itu | Paling "olahraga"; warnanya kuat, sehingga peringatan perlu bentuk sendiri |
| **C. Peta Jalur** | Hari dan minggu adalah jalur dengan perhentian; Coach menjadi garis waktu | Latar biru tua paling sulit dibaca di bawah matahari |
| **D. Aplikasi Latihan** (rekomendasi; permintaan pemilik 2026-12-24) | Pola yang sudah akrab dari aplikasi olahraga: kartu ride, deret angka, grafik berwarna zona, minggu sebagai lingkaran | Paling cepat dipahami, tetapi paling mirip aplikasi lain; pembedanya hanya profil sesi, coach, dan warna hijau toska |

**Mengapa D:** paling dekat dengan yang diminta pemilik, langsung dikenali pesepeda, dan tetap memakai profil sesi sebagai gambar khas. Semua grafiknya SVG/CSS, tanpa pustaka. **B** adalah pilihan bila pembeda dari aplikasi lain lebih penting daripada rasa akrab.

**Keputusan pemilik 2026-12-24:** konsep D dipakai; warna hijau toskanya tidak. Empat kombinasi pengganti, masing-masing terang dan gelap, lolos kontras AA untuk semua teks di mockup:

| Kombinasi | Terang | Gelap | Catatan |
|---|---|---|---|
| [D1. Kobalt & Kuning](uiux-menyeluruh/warna-d1.jpg) (rekomendasi) | Tombol biru kobalt | Tombol kuning di latar biru malam | Biru dan kuning paling mudah dibedakan, termasuk oleh pengguna buta warna merah-hijau |
| [D2. Arang & Limau](uiux-menyeluruh/warna-d2.jpg) | Tombol arang bertulisan limau | Limau di latar arang | Paling sporty; gaya limau di latar gelap sudah umum |
| [D3. Terong & Kunyit](uiux-menyeluruh/warna-d3.jpg) | Tombol ungu terong | Kunyit di latar terong tua | Paling jarang dipakai aplikasi olahraga |
| [D4. Hutan & Jingga](uiux-menyeluruh/warna-d4.jpg) | Tombol hijau hutan | Jingga di latar hijau tua | Paling dekat dengan alam dan jingga PACEY sekarang; hijau dan merah zonanya paling sulit dibedakan pengguna buta warna |

Di mode gelap D1, D3, dan D4, warna tombol sama dengan warna Zona 3. Saat dibangun, keduanya dibedakan supaya blok latihan tidak terlihat seperti tombol.

**Masukan pemilik berikutnya (2026-12-24):** keempat kombinasi di atas masih terasa seperti aplikasi murah; pemilik meminta glassmorphism dan neumorphism, dan membolehkan pustaka. Mode gelap diputuskan ikut HP dan bisa diubah di Pengaturan. Konsep D digambar ulang: sesi hari ini menjadi dial (satu putaran = durasi sesi, tebal busur = intensitas), kaca dipakai untuk yang melayang, permukaan timbul untuk yang disentuh, dan permukaan cekung untuk data.

| Suasana | Terang | Gelap |
|---|---|---|
| [K1. Fajar](uiux-menyeluruh/kaca-1-fajar.jpg) | Biru dengan cahaya persik | Persik di latar biru malam |
| [K2. Grafit](uiux-menyeluruh/kaca-2-grafit.jpg) (**dipilih pemilik 2026-12-24**) | Hitam grafit dengan cahaya emas | Emas di latar grafit |
| [K3. Anggur](uiux-menyeluruh/kaca-3-anggur.jpg) | Merah anggur dengan cahaya merah muda | Merah muda di latar anggur tua |

Kontras teks diukur dari piksel hasil render 18 layar: terendah 4,58, di atas batas AA 4,5. Yang harus dijaga saat dibangun: efek blur dibatasi pada sedikit elemen karena berat di HP murah, kaca diganti warna padat bila perangkat meminta transparansi dikurangi, dan pesan keselamatan memakai permukaan padat. Mockup ini hanya memakai CSS dan SVG. Belum diuji: kelancaran di HP sungguhan, keterbacaan di bawah matahari, dan kontras navigasi kaca saat isi halaman bergulir di belakangnya.

Yang harus diketahui sebelum memilih:
- Semua arah mengganti aturan "Tinta Saja" di DESIGN.md (keputusan pemilik 2026-12-22). Memilih salah satunya berarti mencabut aturan itu. Warna tetap selalu disertai ikon dan teks.
- Gambar detak per menit di Insight butuh data baru: server hanya menyimpan total per zona (`server/rules/hr-summary.ts:18`). Tanpa itu, Insight memakai menit per zona yang sudah ada.
- Prakiraan BMKG datang per tiga jam (`server/rules/weather.ts:17`), jadi mockup tidak menjanjikan prakiraan per jam.
- D memakai pola umum aplikasi latihan, bukan meniru satu aplikasi. Peta rute tidak digambar karena aplikasi tidak mengambil data lokasi ride (`server/intervals/client.ts:126`).
- Keadaan peringatan, mode gelap (terang untuk C), dan desktop belum digambar. Keadaan peringatan digambar lebih dulu setelah arah dipilih.

## Rencana perbaikan
Status: **disetujui pemilik 2026-12-24**, berhenti di tiap tahap untuk dilihat pemilik; grafik detak per menit ikut dibuat di tahap 5. Arah: konsep D, kaca dan neumorfisme, suasana Grafit. Ukuran: **S** = beberapa berkas · **M** = satu layar penuh · **L** = beberapa layar, atau menyentuh server.

| Tahap | Isi | Menyelesaikan | Ukuran |
|---|---|---|---|
| **1. Peringatan cuaca** (selesai 2026-12-24, menunggu dilihat pemilik) | Kalimat saran mengikuti prakiraan ("Hujan sedang: tunda sampai reda"); putusan cuaca naik ke dekat sesi | Masalah 3 (P1) | S |
| **2. Fondasi Grafit** | DESIGN.md baru menggantikan "Tinta Saja"; warna, huruf, dan permukaan di `tokens.css`; tombol, panel, pilihan, dan navigasi; Mode Ikuti HP, Terang, atau Gelap di Pengaturan. Keadaan lelah, terkunci, bendera merah, dan desktop digambar dulu untuk disetujui | Syarat semua tahap berikutnya | L |
| **3. Hari ini** (selesai 2026-12-24, menunggu dilihat pemilik) | Dial sesi, putusan, dan tombol utama di layar pertama; minggu sebagai lingkaran; tren dengan kalimat arti; versi ringan menjadi tombol utama saat lelah | Masalah 1, 3, 5 | L |
| **4. Coach** (selesai 2026-12-24, menunggu dilihat pemilik) | Satu obrolan yang memuat pesan lama sendiri, pemisah hari, jam, posisi baca tetap, "Ke terbaru", kiri dan kanan, "Lapor gejala darurat" selalu terjangkau | Masalah 2 | M |
| **5. Insight** | Hasil paling besar, grafik langsung terlihat, zona berwarna dengan angka dan nama | Masalah 1, 4 | M |
| **6. Sesi** | Dial yang sama, rasa latihan dalam kata-kata, garis waktu minum dan makan | Masalah 1 | M |
| **7. Layar lain** | Onboarding, Laporan mingguan, Ringkasan, Notifikasi, Stok, Pengaturan, Masuk, Privasi, 404, keadaan memuat | Tabel per halaman | L |
| **8. Desktop dan gerak** | Dua kolom di Hari ini dan Insight; grafik tergambar sekali; hover | Masalah 4 | M |

Aturan untuk semua tahap: brief layar disetujui dulu; lulus gerbang SELESAI; Hari ini diukur tetap ≤3 detik di Fast 4G; warna tombol emas dibedakan dari Zona 3 di mode gelap; hasil dilihat pemilik sebelum lanjut. Gamifikasi tetap di R1.

**Pilihan tambahan, grafik detak per menit (M):** server perlu menyimpan ringkasan detak per menit, dan ride lama harus diambil ulang. Tanpa ini, Insight memakai batang menit per zona dari data yang sudah ada.

### Tahap 2: keadaan penting dan desktop (disetujui pemilik 2026-12-24)

![Mode terang](uiux-menyeluruh/grafit-keadaan-terang.jpg)
![Mode gelap](uiux-menyeluruh/grafit-keadaan-gelap.jpg)
![Desktop](uiux-menyeluruh/grafit-desktop.jpg)

| Tingkat | Bentuk | Aturan |
|---|---|---|
| Perhatian, cuaca tunda, terkunci | Kartu kaca, lingkaran ikon jingga timbul, perubahan sesi di cekungan | Kaca hanya di atas latar, tidak di atas isi yang bergulir; bidang padat bila transparansi dikurangi |
| Istirahat dulu | Blok jingga timbul penuh | Nomor 112 dan 119 tetap ada; dial menjadi "Istirahat" |
| Bendera merah | Blok merah timbul penuh, warna sama di terang dan gelap | Dua tombol telepon besar; tidak bisa ditutup |

Versi pertama memakai kotak bergaris dan ditolak pemilik (2026-12-24): kartunya harus kaca dan neumorfisme seperti kartu lain.

- Desktop: navigasi kaca di kiri; sesi di kolom kiri, kondisi tubuh dan perkembangan di kolom kanan.
- Zona 3 di mode gelap menjadi jingga `#E39A45` supaya berbeda dari tombol emas.

**Hasil di kode (2026-12-24).** Semua layar memakai Grafit; susunan isinya baru berubah mulai Tahap 3. Aturannya di [DESIGN.md](../../../../DESIGN.md).

![Terang](uiux-menyeluruh/tahap-2-terang.jpg)
![Gelap](uiux-menyeluruh/tahap-2-gelap.jpg)

- Kontras teks dihitung dari token di titik terburuk tiap permukaan, kedua mode: semuanya ≥4,5:1; tepi isian ≥3:1.
- Hari ini dengan cache kosong di Fast 4G: 1,4 detik. Dengan CPU diperlambat 4×: ±4,9 detik, sama dengan atau tanpa kaca dan bayangan, jadi penyebabnya JavaScript, bukan gaya baru.
- Dial, strip minggu, dan dua kolom desktop belum dikerjakan (Tahap 3 dan 8).

### Hasil tahap 3 (2026-12-24)
Gambar: [terang](uiux-menyeluruh/tahap-3-terang.jpg) · [gelap](uiux-menyeluruh/tahap-3-gelap.jpg). Susunan lengkapnya di [brief Hari ini](../briefs/hari-ini.md).

- Nama sesi, dial, dan tombol utama terlihat tanpa menggulir di 375 × 812, termasuk saat cuaca aman. Saat "Hati-hati" dengan saran panjang, tombolnya sebagian di balik navigasi; saat ada peringatan atau usulan, peringatannya yang di layar pertama.
- Beda dari mockup: letak blok di dial dibagi rata karena program tidak menyimpan urutan pemanasan; grafik detak di kartu ride menyusul di tahap 5; "Napas mulai berat…" menyusul di tahap 6.
- Muat dengan cache kosong: 1,2 detik di Fast 4G; 2,1–2,9 detik bila prosesor diperlambat 4 kali (sekali terukur 5,3 detik saat komputer sibuk).

### Hasil tahap 4 (2026-12-24)

Rincian susunannya di [brief Coach](../briefs/coach.md). Diukur dengan 310 pesan di lebar 375 px.

| Temuan audit | Sebelum | Sesudah |
|---|---|---|
| Penanda waktu | Tidak ada | Nama hari menempel di atas, jam di tiap pesan |
| Posisi baca saat pesan lama masuk | Bergeser 4.481 px | Bergeser paling banyak 1 px |
| Memuat riwayat | Tombol, 10 ketukan sampai awal | Sendiri saat digulir; tombol tetap ada |
| Pindah halaman lalu kembali | Riwayat dan posisi hilang | Keduanya tetap |
| Kembali ke pesan terbaru | Gulir manual | "Ke terbaru" atau "Ada pesan baru" |
| Lapor gejala darurat | Di paling atas, jauh dari layar | Selalu terlihat |

Hasil pertama tidak sama dengan mockup (kepala, gelembung, usulan, penilaian, kotak tulis, cahaya latar); pemilik menegurnya dan semuanya disamakan di hari yang sama. Beda yang disengaja: tombol "Darurat" menggantikan ikon kalender, dan ada kalimat isi sesi di bawah usulan. Perbandingannya: [mockup dan aplikasi](uiux-menyeluruh/tahap-4-banding-mockup.jpg). Audit kode kedua untuk penyamaan ini: 0 CRITICAL, 3 WARNING, 1 INFO, semuanya diperbaiki.

Peninjau kode terpisah: 1 CRITICAL, 5 WARNING, 6 INFO. Semuanya ditangani; W5 sebagian, karena keputusan posisi awal kini fungsi murni yang diuji sedangkan pengait gulirnya diperiksa di browser. CRITICAL: setelah melapor gejala, blok 112/119 bisa di luar layar saat kembali ke Coach. Riwayat kini baru tampil setelah status terbaru diterima, dan layar terkunci selalu dibuka dari atas.

Belum dicoba di HP sungguhan. Jawaban coach diuji dengan aliran tiruan di browser, bukan AI sungguhan. Di teks 200%, tombol melayang dan kotak tulis menyisakan sedikit ruang untuk obrolan.

Gambar: [terang](uiux-menyeluruh/tahap-4-terang.jpg), [gelap](uiux-menyeluruh/tahap-4-gelap.jpg).

### Hasil tahap 5 (2026-12-24)

Gambar: [mockup dan aplikasi](uiux-menyeluruh/tahap-5-banding-mockup.jpg) · [keadaan lain](uiux-menyeluruh/tahap-5-keadaan.jpg). Susunannya di [brief Insight](../briefs/insight.md).

- Hasil ride menjadi judul layar, lalu grafik detak berwarna zona, angka ride, batang zona, rasa ride, dan "Kata coach". Kartu ride terakhir di Hari ini memakai grafik yang sama.
- Server menyimpan rata-rata detak per menit. Ride lama dilengkapi 5 per malam, sampai 42 hari ke belakang. Angka ini tidak dikirim ke AI. Halaman privasi diperbarui.
- Beda dari mockup: baris "35 dari 35 menit", kalimat penilaian di "Kata coach", Membantu/Tidak, "Jadwalmu tidak berubah", dan Detail, karena wajib di PRD § 8.4; angka batas zona ditulis di luar grafik supaya terbaca; tanggal disingkat supaya sebaris; batas bawah target 115, bukan 114, karena 114 masih Zona 1; di "Angka ride", beban dan detak rata-rata bertukar tempat supaya semua angka sebaris di 360 px.
- Audit kode terpisah: 0 CRITICAL, 3 WARNING, 8 INFO. Semuanya diperbaiki kecuali dua batasan yang dicatat di kode: warna grafik ride lama memakai batas zona sekarang, dan ride yang rekamannya selalu gagal diambil dicoba lagi tiap malam.
- Belum: HP sungguhan, dan pengambilan ulang dari intervals.icu sungguhan (diuji dengan jawaban API tiruan).

### Hasil tahap 6 (2026-12-24)

Gambar: [Sesi terang dan gelap](uiux-menyeluruh/tahap-6-sesi.jpg) · [keadaan lain](uiux-menyeluruh/tahap-6-keadaan.jpg). Susunannya di [brief Sesi](../briefs/sesi.md). Sesi tidak punya mockup, jadi mengikuti gaya Hari ini dan Insight.

- Dial yang sama dengan Hari ini, rasa tiap bagian sesi dalam kata-kata, dan garis waktu makan dan minum. Kalimat rasa juga tampil di Hari ini.
- Audit kode terpisah: 0 CRITICAL, 3 WARNING, 3 INFO, semuanya diperbaiki. Ketiga peringatannya soal cuaca: putusan untuk sesi yang sudah selesai, "Berangkat jam 16.00" di bawah larangan berangkat, dan saran cuaca yang turun ke bawah setelah jam mulai.
- Kalimat rasa per zona ditulis dari uji bicara yang umum dipakai pesepeda; belum ditinjau pelatih.
- Belum: HP sungguhan.

### Hasil tahap 7 (2026-12-24)

Gambar: [terang](uiux-menyeluruh/tahap-7-terang.jpg) · [gelap](uiux-menyeluruh/tahap-7-gelap.jpg) · [onboarding](uiux-menyeluruh/tahap-7-onboarding.jpg). Layar ini tidak punya mockup; perubahan per layar dicatat di briefnya.

- Selesai: Notifikasi, Laporan, Ringkasan, Yang coach ingat, Stok, Pengaturan, Masuk, onboarding, Privasi, 404, keadaan memuat, dan tab induk untuk Laporan, Ringkasan, dan Stok.
- Audit kode terpisah: 0 CRITICAL, 5 WARNING, 7 INFO. Semua peringatan diperbaiki, termasuk kalimat di Masuk yang semula mengaku program disusun dari tidur.
- Sengaja dibiarkan: `language` dan `tone` tetap di API; Stok menyalakan tab Pengaturan walau dibuka dari Sesi.
- Belum: "satu keberhasilan, satu fokus" di Laporan butuh perubahan keluaran AI; "Kembali" di Insight tetap ke Hari ini walau dibuka dari Notifikasi; HP sungguhan.

### Hasil tahap 8 (2026-12-24)

Gambar: [banding mockup](uiux-menyeluruh/tahap-8-banding-mockup.jpg) · [Insight dan Sesi](uiux-menyeluruh/tahap-8-desktop.jpg) · [keadaan lain](uiux-menyeluruh/tahap-8-keadaan.jpg).

- Dua kolom di Hari ini, Insight, dan Sesi mulai 1024 px. Layar lain tetap satu kolom baca.
- Grafik, batang, dan busur dial tergambar sekali; tombol dan panah baris menanggapi kursor; semua berhenti saat gerak dikurangi. Label navigasi HP tidak lagi patah di teks 200%.
- Beda dari mockup desktop: tidak ada lingkaran inisial; dial lebih kecil; Tren di bawah selebar layar; ada Rencana minggu ini, Kesegaran, dan daftar ride. Di HP, Ride terakhir kini sebelum Tren.
- Audit kode terpisah: 0 CRITICAL, 2 WARNING (urutan Tren di brief, dokumen lama), 4 INFO; dokumen dan tiga INFO diperbaiki. Dibiarkan: busur dial bergerak lagi bila sesinya sendiri berubah.

## Yang tidak tercakup
- HP sungguhan, pembaca layar, dan pembesaran teks 200% tidak diuji ulang di putaran ini.
- Desktop tidak diambil untuk akun lelah, terkunci, dijeda, dan kosong, 404, serta onboarding langkah 2–9. Mode gelap diambil untuk Masuk, Hari ini, Coach, Sesi, Insight, Notifikasi, dan Ringkasan.
- Kartu usulan cuaca dan zona di Sesi, pencarian wilayah di onboarding, dan `/komponen` (khusus pengembangan) tidak dibuka.
- Warna, kontras, dan animasi diukur pada keadaan awal akun berisi, bukan pada semua keadaan.
- Penilaian "bingung" dan "membosankan" berasal dari pemilik dan penilaian ahli, belum dari uji dengan pesepeda pemula.
