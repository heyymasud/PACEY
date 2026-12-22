# Discovery — AI Cycling Coach

> Status: **discovery ulang selesai** (2026-12-18 s.d. 2026-12-21). Input untuk `plan-prd`. Versi 2026-10-06 tersimpan di § Hipotesis lama sebagai arsip; keputusan di § 1–6 yang berlaku.
>
> Urutan bahasan: 1. Masalah & pengguna → 2. Ambisi produk → 3. Core loop → 4. Fitur per area (detail + aturan + kasus tepi) → 5. Prioritas v1 → 6. Riset kelayakan & keputusan teknis.

## 1. Masalah & pengguna ✅

| Topik | Keputusan (2026-12-18) | Dampak ke produk |
|---|---|---|
| Pengguna awal | Pemilik (founder) + teman | — |
| Perangkat | **Tidak terikat merek** — perangkat apa pun yang sync ke intervals.icu (Huawei, Garmin, Coros, Wahoo, bike computer). Watch Fit 3 milik pemilik hanya salah satu contoh | Fitur dirumuskan per kemampuan/jenis sensor, bukan per model |
| Level atlet utama | **Pemula (<1 tahun)** | Coach harus *mengajar*: istilah (TSS, zona, form) dijelaskan bahasa awam; program mulai konservatif; keselamatan prioritas |
| Jenis ride | Road outdoor, MTB/gravel, commute/santai. **Tanpa indoor trainer** | Semua sesi harus bisa dijalankan outdoor dengan HR saja. Commute tetap dihitung sebagai beban (kelelahan), detail perlakuan dibahas di § 4 |
| Waktu latihan | **Per pengguna**, dari personalisasi saat onboarding | Program menyesuaikan jam tersedia tiap pengguna |
| Target event | Belum ada saat ini (fitur persiapan event tetap dibutuhkan) | — |
| Panduan saat ride | Pengguna **memantau HR sendiri di jam**; **setelah ride** app menilai apakah sesi sesuai rencana | Sesi pemula harus sederhana (mis. "60 menit Zona 2"), bukan interval rumit. Penilaian kepatuhan sesi = fitur inti |

**Masalah yang diselesaikan (semua dibutuhkan, prioritas di § 5):**
- A. Tidak tahu harus latihan apa → program jelas
- B. Tidak paham data latihan → penjelasan data
- C. Persiapan event spesifik
- Insight otomatis tiap selesai ride (terkait ride terakhir)
- Nutrisi: **fueling saat ride** (karbo/minum per X menit/km, rencana sebelum + evaluasi sesudah) dan **makan sebelum & sesudah ride**. **Bukan** nutrisi harian/kalori/log makanan.

## 2. Ambisi produk ✅

**Mulai pribadi, lalu produk.** v1 untuk pemilik + teman sebagai validasi; fondasi disiapkan agar bisa jadi produk publik (data per pengguna terpisah, bilingual, batas biaya). Pendaftaran bebas & pembayaran ditunda.

### Gamifikasi: misi + visual progres ✅

| Aspek | Keputusan | Alasan |
|---|---|---|
| Sumber XP | **Program dulu, pencapaian = bonus.** XP utama: sesi sesuai rencana (dinilai analisa pasca-ride), hari istirahat dijalani, konsistensi mingguan, check-in. Bonus: pencapaian (50 km pertama, tanjakan pertama) yang tidak melanggar program | Misi km/elevasi murni mendorong pemula overtraining, bertentangan dengan coach & fitur keselamatan |
| Visual | **Avatar pesepeda yang berevolusi** (orang biasa → atlet), ±6 tier, naik **otomatis** dari XP; pencapaian = lencana | User ingin merasa *dirinya* berubah. Ide awal "rumah" diganti karena rumah adalah objek di luar diri |
| Bukti progres | Kartu **bukti progres dari data asli**, diterjemahkan bahasa awam (fondasi aerobik naik X%, resting HR turun, kecepatan di HR sama naik) | Avatar = motivasi; data asli = rasa "aku benar-benar berubah" |
| Koin / toko | **Tidak di v1** | Butuh desain ekonomi + banyak aset gambar; tambah bila diminta |
| Saat tidak aktif | Avatar **tidak pernah turun tier**. Data asli tetap jujur (kebugaran turun disampaikan lembut oleh coach) | Hukuman membuat pemula berhenti total; kenyataan tidak boleh dibohongi |

Detail XP, tempo tier, misi, kustomisasi: § 4.7. Terbuka (tahap desain): sumber ilustrasi avatar (ilustrator vs AI-generated).

## 3. Core loop ✅

| Momen | Yang dialami pengguna |
|---|---|
| Pagi | Kartu "Hari ini": kondisi tubuh dari jam (tidur, resting HR) + sesi hari ini. Tubuh lelah → coach sarankan sesi diringankan. Notifikasi pengingat sesi |
| Sebelum ride | Ringkasan sesi (mis. "60 menit, HR 120–135") + rencana fueling (minum/makan per X menit/km) + saran makan pre-ride |
| Setelah ride | Ride masuk otomatis → notifikasi "analisa siap" → insight: kepatuhan terhadap rencana, penjelasan data bahasa awam, evaluasi fueling, saran makan recovery, XP |
| Mingguan | Ringkasan minggu + bukti progres + program minggu depan |
| Kapan saja | Chat dengan coach |

| Aspek | Keputusan | Alasan |
|---|---|---|
| Ride di luar program (commute, group ride, santai) | **Dianalisa & dihitung bebannya; program menyesuaikan** bila berat. XP bonus kecil, tanpa XP "sesuai program" | Kelelahan nyata harus tercermin di program |
| Ritme program | **Disusun mingguan + disesuaikan harian** (sesi terlewat, ride bebas, tubuh lelah) | Pengguna bisa merencanakan minggunya, coach tetap adaptif |
| Check-in pagi | **Otomatis dari jam + 1 tap opsional** rasa tubuh (segar/biasa/pegal/sakit) | Beban harian minimal |
| Notifikasi | **Push notification PWA** (analisa siap, pengingat sesi) | Perlu verifikasi di § 6: push PWA di iPhone butuh "Add to Home Screen" |

## 4. Fitur per area

Semua area ✅: 4.1 Onboarding · 4.2 Data & metrik · 4.3 Program adaptif · 4.4 Insight pasca-ride & kepatuhan sesi · 4.5 Fueling & makan pre/post ride · 4.6 Chat & memori coach · 4.7 Gamifikasi · 4.8 Persiapan event · 4.9 Keselamatan · 4.10 Cuaca

### 4.1 Onboarding & personalisasi ✅

Target ±5 menit, bisa disimpan & dilanjutkan. Semua data profil bisa diubah kapan saja di Pengaturan; perubahan berlaku mulai program minggu berikutnya.

| # | Langkah | Isi |
|---|---|---|
| 1 | Undangan → akun | Link undangan, login, pilih bahasa (ID/EN) |
| 2 | Hubungkan data (dianjurkan, **tidak memblokir**) | Wizard bergambar: akun intervals.icu → hubungkan platform perangkat (Huawei Health, Garmin Connect, Coros, Wahoo, dll.) → beri izin ke app (OAuth), + tombol "cek koneksi". Jika dilewati, terus diingatkan |
| 2b | Perangkat & sensor HR | Pengguna pilih perangkat + jenis sensor HR (**pergelangan / chest strap / armband**); bisa diubah di Pengaturan. Nama perangkat dari intervals.icu = petunjuk tambahan |
| 3 | Profil | Usia, jenis kelamin, berat, tinggi, kota (cuaca), sepeda yang dimiliki (road/MTB/gravel/harian) |
| 4 | Skrining kesehatan | **Kuesioner sendiri** (bukan teks PAR-Q+, karena lisensinya butuh izin tertulis & tanpa modifikasi): jantung/tekanan darah, nyeri dada, pusing/pingsan, penyakit kronis & obat, cedera tulang/sendi, larangan dokter. Bahasa awam ID/EN. **Wajib ditinjau dokter sebelum R1** |
| 5 | Target | **1 utama + 1 sekunder (opsional)**; program dioptimalkan untuk target utama. Tanggal event jika ada |
| 6 | Jadwal | Per hari: bisa/tidak + maksimal menit; hari ride panjang; jam biasa gowes (pagi/sore) |
| 7 | Titik awal | Ada riwayat → dari data. Tanpa/minim riwayat → **minggu kalibrasi** (1–2 minggu ride santai terpandu, zona sementara dari usia, dapat XP), program penuh setelahnya |
| 8 | Hasil | Avatar Tier 1 + program minggu pertama + penjelasan "kenapa programmu begini" |

| Aturan | Keputusan |
|---|---|
| Skrining berisiko | **Program terkunci** sampai pengguna konsultasi dokter dan mencentang "sudah diizinkan dokter". Disclaimer jelas. Chat tetap bisa |
| Belum terhubung data | Program kalibrasi & chat jalan; **analisa ride & XP "sesuai program" baru aktif setelah terhubung** |
| Upload manual | Tombol **upload FIT/GPX diteruskan ke intervals.icu** via API (dedup berdasarkan hash file). File tanpa HR → ride dicatat, coach jelaskan zona tidak bisa dinilai |
| Tanpa intervals.icu sama sekali | **Ditunda** ke fase produk (butuh membangun ulang perhitungan metrik sendiri) |

Fakta riset (2026-12-18, 4.1):
- Export GPX bawaan Huawei Health = "Export route"; dokumen resmi tidak menyebut HR. HR di GPX biasanya lewat konverter pihak ketiga: https://consumer.huawei.com/en/support/content/en-us15893332 , https://github.com/CTHRU/Hitrava
- intervals.icu API: `POST /api/v1/athlete/{id}/activities` multipart field `file` (.fit/.gpx/.gz/.zip), dedup hash konten (sumber forum, cek ulang di api-docs saat arsitektur): https://forum.intervals.icu/t/api-access-to-intervals-icu/609/69

### 4.2 Data & metrik ✅

| Jenis data (via intervals.icu) | Isi | Dipakai untuk |
|---|---|---|
| Aktivitas | HR (stream), GPS, jarak, kecepatan, elevasi, durasi | Insight pasca-ride, beban, kepatuhan sesi, XP |
| Wellness harian | Tidur, resting HR, berat (jika ada) | Kartu pagi, tanda kelelahan, bukti progres |
| Riwayat awal | Tergantung integrasi perangkat (Huawei: maks 1 tahun) | Titik awal tanpa kalibrasi |

**Nama metrik awam** (istilah teknis bisa dibuka lewat tombol "?"):

| Teknis | Di app | Arti singkat |
|---|---|---|
| CTL | Kebugaran | Fondasi dari latihan ±6 minggu terakhir |
| ATL | Kelelahan | Beban ±7 hari terakhir |
| TSB | Kesegaran | Kebugaran − kelelahan; negatif = sedang lelah |
| hrTSS | Beban ride | Seberapa berat satu ride bagi tubuh |
| Zona HR 1–5 | Zona 1 Santai … Zona 5 Maksimal | Dengan rentang bpm milik pengguna |

| Aturan | Keputusan |
|---|---|
| Sumber angka metrik | **Pakai angka intervals.icu**; app tidak menghitung ulang |
| Dashboard | **Ringkas + link ke intervals.icu**: kartu Hari ini, tren kebugaran/kesegaran, beban minggu ini, daftar ride. Grafik lengkap = enhancement nanti bila dibutuhkan |
| Perubahan zona HR | **Coach mengusulkan + menjelaskan, pengguna menyetujui** (mis. HR maks baru tercatat) |
| Sensor HR pergelangan di MTB/gravel | Onboarding & coach **menganjurkan chest strap**. Ride MTB/gravel dengan sensor pergelangan: kepatuhan dinilai **terutama dari durasi & rasa ride**, HR hanya pendukung; tidak dipakai untuk mengubah zona (riset § 6: meleset ±20 bpm) |
| Data HR rusak (lonjakan/terputus) | **Ditandai, tidak menghukum**: coach beri tahu data kurang akurat; kepatuhan dinilai dari durasi/jarak; XP tetap jika durasi sesuai; bagian rusak tidak dipakai untuk mengubah zona |
| Putuskan koneksi & hapus akun + semua data | Usulan masuk v1 (murah sejak awal, wajib saat jadi produk). Cek UU PDP di § 6 |

Verifikasi di § 6: akurasi HR optik pergelangan saat bersepeda (terutama MTB).

### 4.3 Program adaptif ✅

**Mesin: hybrid.** Aturan keamanan tetap = pagar (batas kenaikan beban, minggu pemulihan, jarak antar hari berat, batas intensitas pemula); AI memilih & menyesuaikan sesi di dalam pagar dan menjelaskan alasannya.

**Pustaka sesi** (semua outdoor, cukup pantau HR di jam):

| Sesi | Isi | Kapan muncul |
|---|---|---|
| Istirahat | Tidak gowes / jalan santai | Tiap minggu |
| Pemulihan | 30–45 menit Zona 1 | Setelah hari berat |
| Endurance | 45–90 menit Zona 2 | Inti program |
| Ride panjang | Zona 2, durasi naik bertahap | Hari ride panjang pilihan pengguna |
| Tempo | Blok Zona 3 (mis. 2×10 menit) | Mulai minggu ke-3 |
| Interval sederhana / tanjakan | Blok Zona 4 pendek | Fase bangun |

**Struktur:** kalibrasi (1–2 minggu) → fondasi → bangun; ada event → + puncak & tapering (detail § 4.8). Kerangka mingguan mengikuti jadwal onboarding; dua sesi berat tidak pernah berurutan.

| Aturan | Keputusan |
|---|---|
| Intensitas pemula | **Mayoritas Zona 2.** 1 sesi berat (tempo/tanjakan) per minggu mulai minggu ke-3 (setelah kalibrasi + 2 minggu fondasi); 2 sesi berat di fase bangun |
| Tanpa target event | **Siklus 4 minggu bergulir** (3 minggu naik + 1 minggu pemulihan); review progres tiap akhir siklus, penekanan disesuaikan target (performa/bugar/berat) |
| Batas kenaikan beban | Kebugaran (CTL) naik maks **±3–4 poin/minggu** untuk pemula (angka awal, sintesis sumber coaching; disetel ulang saat arsitektur/uji) |
| Kontrol pengguna | **Geser sesi ke hari lain dalam minggu yang sama** (app validasi aturan, mis. tidak 2 berat berurutan) **atau minta coach "ganti sesi ini"**. Tidak bisa edit durasi/zona bebas |
| Sesi terlewat | Tidak digandakan. Sesi berat digeser jika masih ada slot minggu itu; jika tidak, dilewati |
| Ride bebas yang berat | Sesi berat berikutnya diganti ringan |
| Tanda lelah (kesegaran sangat negatif, resting HR naik, tidur buruk, tap "pegal/sakit") | Sesi hari itu diringankan / diganti istirahat + penjelasan. Ambang angka ditentukan bersama § 4.9 |
| Sakit / cedera | **Mode jeda**: program berhenti; saat lanjut, beban diturunkan sesuai lama jeda |

Fakta riset (2026-12-18, 4.3):
- Ramp CTL: Friel ±5–8/minggu untuk kebanyakan atlet, >10 berisiko; Couzens 3–5/minggu jangka panjang; plan pemula TrainingPeaks ramp ±3,7. Tidak ada standar khusus pemula: https://www.trainingpeaks.com/learn/articles/why-ramp-rate-is-an-important-training-metric/ , https://alancouzens.com/blog/CTLramp.html , https://www.trainingpeaks.com/training-plans/cycling/road-cycling/tp-415565/basecamp-road-build-to-peak-beginner-6-8-hours-per-week-5-days-per-week
- 80/20 berasal dari atlet elite (lihat sumber di bawah); bukti untuk pemula tipis, coach tidak sepakat; definisi Zona 2 belum konsensus & pemula sering kebablasan dengan HR: https://trainright.com/why-zone-2-hype-is-bad-for-you/ , https://pubmed.ncbi.nlm.nih.gov/40225831/

### 4.4 Insight pasca-ride & penilaian kepatuhan ✅

**Alur:** ride masuk intervals.icu → webhook ke app → analisa AI → push "Analisa ride-mu siap" (beberapa menit setelah sync).

**Format: kartu ringkas + detail.** Ringkasan langsung terlihat; data & fueling bisa dibuka. Urutan tetap:

| # | Bagian | Keterangan |
|---|---|---|
| 1 | Penilaian | Label + angka pendukung (durasi vs rencana, % waktu di zona) |
| 2 | Yang bagus | Pujian spesifik |
| 3 | Satu hal yang diperbaiki | **Hanya satu** per ride |
| 4 | Data bahasa awam (detail) | Waktu per zona, beban ride, perbandingan dengan ride serupa |
| 5 | Fueling & recovery (detail) | Lihat § 4.5 |
| 6 | Dampak ke program | Perubahan sesi berikutnya bila ada |
| 7 | XP | Lihat § 4.7 |

Tombol **"Tanya coach soal ride ini"** → chat dengan konteks ride. Ride bebas: insight tanpa penilaian kepatuhan.

| Aturan | Keputusan |
|---|---|
| Label kepatuhan | **Sesuai / Sebagian / Belum sesuai** |
| Penilaian asimetris | Sesi santai: terlalu keras = kesalahan utama; sedikit di bawah zona tidak dihukum. Sesi berat: tidak mencapai zona = kesalahan utama |
| Ambang awal | **Sesuai** = durasi ≥80% rencana **dan** ≥70% waktu bergerak di zona target (atau di bawahnya untuk sesi santai). **Sebagian** = salah satu terpenuhi. **Belum sesuai** = tidak keduanya. Disetel saat uji |
| Waktu yang dinilai | **Hanya waktu bergerak** (berhenti/lampu merah diabaikan) |
| Toleransi lonjakan HR | Lonjakan di atas zona **<2 menit** tidak dihitung pelanggaran, **selama total ≤15% durasi sesi**; lewat batas → semua dihitung. Coach tetap menyebut & memberi tips (turunkan gigi). Alasan: HR terlambat merespon usaha; medan outdoor; mencegah frustrasi tanpa membuka celah |
| Rasa ride (RPE) | **1 tap opsional**: ringan / pas / berat / sangat berat. Dipakai untuk deteksi kelelahan & HR tidak akurat |
| Data HR rusak | Sesuai § 4.2 (ditandai, tidak menghukum) |
| Nada coach | **Bisa dipilih pengguna** di Pengaturan: Santai-suportif (default, "kamu") / Formal ("Anda") / Tegas. Dua bahasa. Isi saran harus sama, hanya gaya berbeda (perlu diuji per nada) |

### 4.5 Fueling & makan sebelum/sesudah ride ✅

| Momen | Isi |
|---|---|
| Sebelum ride | Saran makan sesuai jam gowes (subuh → camilan ringan; sore → makan 2–3 jam sebelumnya) |
| Selama ride (rencana) | Per **menit dan km** (km dari kecepatan rata-rata pengguna), dibuat **mudah diingat** karena jam tidak memberi pengingat. Mis. "minum ±150 ml tiap 15 menit, 1 pisang di menit ke-45" |
| Setelah ride | Evaluasi fueling **umum** (dari durasi, intensitas, cuaca; **tanpa input pengguna**) + saran makan recovery. Ride pendek/santai → "makan seperti biasa"; menyesuaikan target turun berat |

| Aturan | Keputusan |
|---|---|
| Level fueling | **Dari data latihan asli, bukan tier avatar** (tier = konsistensi, bukan kesiapan pencernaan). **Standar** (default): <60 menit cukup minum; 1–2 jam ±30 g/jam; >2 jam s.d. 60 g/jam. **Terlatih**: s.d. ±90 g/jam (campuran glukosa:fruktosa) untuk ride >2,5 jam, dibuka bila kebugaran (CTL) di atas ambang **dan** sudah beberapa ride >2,5 jam. Naik level = coach usul, pengguna setuju. Ambang ditetapkan saat uji |
| Sumber angka gizi | **Tabel terkurasi** yang kita tetapkan; AI tidak boleh mengarang nilai gizi |
| Jenis makanan | Makanan lokal (pisang, roti, kurma, nasi, minuman isotonik) **dan** produk olahraga (gel, energy bar, isotonik) |
| Stok fueling saya | Pengguna memilih item yang biasa dibawa dari daftar terkurasi atau **tambah item sendiri** (gram karbo dari label). Rencana memakai stok ini; tiap rekomendasi bisa **diganti item sejenis** dengan karbo setara |
| Cairan | Tanpa angka ml/jam baku (400–800 ml/jam tidak ditemukan di sumber primer). Perkiraan dari durasi + cuaca panas/lembap; prinsip ACSM: kehilangan berat akibat keringat ≤2% |
| Timbang sebelum/sesudah (laju keringat) | **Ditunda** |
| Profil tambahan (onboarding) | Alergi, vegetarian, pantangan makanan |
| Batas keamanan | Kondisi medis dari skrining (mis. diabetes) → hanya saran umum + sarankan dokter/ahli gizi |

Fakta riset (2026-12-18, 4.5):
- Karbo saat latihan: 30–60 g/jam (ACSM); s.d. ~90 g/jam untuk >2,5 jam dengan multiple transportable carbs; latihan ±30–60 menit tidak perlu asupan besar; rekomendasi untuk atlet terlatih: https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807 , https://link.springer.com/article/10.1007/s40279-014-0148-z/fulltext.html
- ACSM fluid replacement: cegah dehidrasi >2% berat badan: https://pubmed.ncbi.nlm.nih.gov/17277604/
- ISSN nutrient timing: https://link.springer.com/10.1186/s12970-017-0189-4

### 4.6 Chat & memori coach ✅

| Jenis chat | Contoh |
|---|---|
| Tanya data sendiri | "Kenapa beban ride kemarin tinggi?", "Ada progres bulan ini?" |
| Belajar | "Zona 2 itu apa?", "Kenapa ada minggu pemulihan?" |
| Ubah program | "Besok lembur, geser sesi", "Lutut kiri sakit", "Mau ikut event tanggal X" |
| Saran praktis | Teknik menanjak, posisi duduk, perawatan sepeda dasar, persiapan ride panjang |
| Fueling | "Besok ride 3 jam, bawa apa?" (memakai Stok fueling saya) |

| Aturan | Keputusan |
|---|---|
| Aksi dari chat | **Coach usul + kartu tombol konfirmasi** (mis. "Sesi Rabu dipindah ke Kamis — Setuju?"). Aturan keamanan program (§ 4.3) tetap berlaku |
| Memori | **Disimpan otomatis** (cedera/keluhan, preferensi, batasan jadwal, event, sepeda, ringkasan obrolan penting) + halaman **"Yang coach ingat tentang kamu"** untuk melihat, mengoreksi, menghapus |
| Kuota | **Kuota chat harian + penghitung sisa** terlihat. Angka ditetapkan di tahap arsitektur setelah hitung biaya. Insight pasca-ride & laporan mingguan **tidak** memakai kuota chat |
| Cakupan topik | **Sepeda, latihan, nutrisi olahraga, recovery.** Di luar itu ditolak sopan & diarahkan kembali. Pertanyaan medis serius → aturan § 4.9 |
| Pengingat proaktif | **Template tanpa AI** (mis. tidak gowes ≥5 hari → ajak sesi ringan). Ambang hari ditetapkan saat desain |

### 4.7 Gamifikasi ✅

Dasar (§ 2): avatar ±6 tier naik otomatis dari XP, tidak pernah turun; lencana; bukti progres; tanpa koin.

**Tabel XP** (proporsi disetujui; angka dikalibrasi saat uji agar tempo tier tercapai):

| Aksi | XP | Catatan |
|---|---|---|
| Sesi program Sesuai | 100 | Label dari § 4.4 |
| Sesi program Sebagian | 60 | |
| Sesi program Belum sesuai | 30 | Usaha tetap dihargai |
| Hari istirahat dijalani | 30 | Hanya jika tidak ada ride berat hari itu (commute ringan boleh) |
| Ride bebas | 20 | Maks 1/hari (anti-farming) |
| Check-in pagi | 10 | |
| Semua sesi minggu itu selesai | +150 | Bonus mingguan |
| Misi mingguan selesai | +75 per misi | Angka usulan, dikalibrasi |
| Lencana | +50 | Mis. 50 km pertama, tanjakan pertama, 4 minggu konsisten |

Belum terhubung data → XP sesi program belum aktif (§ 4.1).

| Aturan | Keputusan |
|---|---|
| Tempo tier | Pengguna konsisten mencapai tier terakhir "Atlet" dalam **±12 bulan**. Tier awal cepat (tier 2 dalam ±2 minggu), tier akhir makin lama |
| Misi | **3 misi mingguan**, reset tiap Senin: 2 dari program (mis. "3 sesi sesuai", "1 ride panjang") + 1 bonus (mis. "ride 40 km", "rute tanjakan baru") yang dicek aman terhadap program |
| Kustomisasi avatar | **Pilih gender saja** (2 versi × 6 tier = 12 gambar) |
| Bukti progres — kapan | **Rapor bulanan** + saat naik tier |
| Bukti progres — isi | Tren kebugaran, tren resting HR, ride terjauh, total km, minggu konsisten, berat badan (jika target), "kecepatan di HR yang sama" (berlabel *perkiraan*: angin & medan berpengaruh) |
| Aturan kejujuran | Kartu hanya muncul bila data cukup (mis. min. 4 minggu); tanpa data cukup, coach tidak membuat klaim progres |

### 4.8 Persiapan event ✅

| Langkah | Isi |
|---|---|
| Tambah event | Nama, tanggal, jenis (gran fondo/fun ride/lomba road/MTB/touring), jarak, elevasi, **GPX rute opsional** |
| Cek kesiapan | Coach bandingkan target vs kebugaran & sisa waktu |
| Program | Fondasi → bangun → puncak → **taper** |
| H-3: kartu "Rencana hari H" | Pacing berbasis HR (jangan mulai terlalu keras, batas zona di tanjakan), fueling per km, makan H-1 & pagi hari H, checklist (sepeda, ban, lampu, botol), cuaca |
| Setelah event | Analisa event + minggu pemulihan + lencana event |

| Aturan | Keputusan |
|---|---|
| Target tidak realistis | **Peringatkan + beri opsi**: jarak lebih pendek / event dengan tanggal lebih jauh / lanjut dengan rencana "finish dengan aman". Pengguna memutuskan; batas kenaikan beban (§ 4.3) tetap berlaku |
| Beberapa event | **1 event utama** (puncak + taper penuh). Event lain = **event latihan**: taper mini 1–2 hari, dihitung sebagai ride berat |
| Taper | Volume turun **41–60%**, intensitas & frekuensi tetap. Lama **menyesuaikan kebugaran**: ±1 minggu pemula s.d. 2 minggu terlatih (sintesis; riset pada atlet terlatih) |
| GPX rute | **Opsional.** Dipakai untuk profil tanjakan (pacing per segmen) & fueling per km; lokasi water station dipakai bila ada di file (waypoint), jika tidak pengguna bisa input km-nya. Tanpa GPX: jarak & elevasi total |
| Carb loading | **Ikut level fueling** (§ 4.5): Standar → tambah porsi karbo moderat H-1 untuk event >2 jam; Terlatih → carb loading sesuai pedoman. Angka dari tabel terkurasi |

Fakta riset (2026-12-18, 4.8):
- Taper optimal ±2 minggu, volume −41–60%, intensitas & frekuensi tetap (Bosquet 2007): https://pubmed.ncbi.nlm.nih.gov/17762369/
- Atlet endurance: taper ≤21 hari, volume −41–60% (Wang 2023): https://pmc.ncbi.nlm.nih.gov/articles/PMC10171681/

### 4.9 Keselamatan ✅

| Level | Pemicu (angka awal, disetel saat uji) | Respon coach |
|---|---|---|
| 🟡 Perhatian | **Satu** sinyal: kesegaran < −30% (form relatif/persen); resting HR ≥5 bpm di atas rata-rata 30 hari selama 2 hari berturut; tidur <6 jam 2 malam; rasa ride "sangat berat" pada sesi santai | Sesi hari itu diringankan + penjelasan |
| 🟠 Istirahat | **≥2 sinyal** sekaligus, **atau** 1 sinyal bertahan ≥3 hari, **atau** tap "sakit" | Sesi diganti istirahat/pemulihan; berlanjut >±7 hari → sarankan dokter |
| 🔴 Bendera merah medis | Nyeri dada, pingsan/hampir pingsan, jantung berdebar tidak teratur, sesak tidak sebanding usaha (dari chat atau tap) | **Hentikan latihan**, tampilkan **112 / 119**, **program terkunci** sampai konfirmasi izin dokter (seperti skrining § 4.1) |

| Aturan | Keputusan |
|---|---|
| Mengabaikan peringatan | **Boleh untuk Kuning & Oranye** (coach mencatat & mengingatkan; XP normal). **Merah tidak bisa diabaikan** |
| Sakit (flu/demam) | **Konservatif**: demam, nyeri badan, atau gejala dada → tidak latihan sampai ±24–48 jam bebas gejala, lalu mulai ringan. Gejala ringan di atas leher (pilek) → hanya sesi ringan. Heuristik coaching, bukan aturan medis |
| Nyeri / cedera | Coach tanya letak, tajam vs pegal, sudah berapa lama → modifikasi atau mode jeda. Nyeri tajam, bengkak, atau >±1 minggu → sarankan dokter/fisioterapis. **Coach tidak pernah mendiagnosis** |
| Disclaimer medis | Di onboarding + di setiap jawaban yang menyentuh kesehatan |
| Usia | **Bebas; pengguna <18 tahun wajib izin wali.** Dampak: alur persetujuan wali di onboarding, pedoman latihan & zona HR remaja yang berbeda, dan data anak di UU PDP butuh persetujuan orang tua/wali |

Terbuka dari 4.9 (riset di § 6): batas usia terendah yang dilayani; mekanisme verifikasi izin wali; pedoman latihan & fueling remaja; aturan UU PDP untuk data anak & data kesehatan.

Fakta riset (2026-12-20, 4.9):
- Zona form intervals.icu (mode persen, skala ke kebugaran): optimal ±−10% s.d. −30%, risiko tinggi < −30% (sumber forum, cek ulang): https://forum.intervals.icu/t/zones-of-form-in-fitness-chart/3623.md , https://www.trainerroad.com/forum/t/overtraining-per-intervals-icu/82946
- Resting HR: tidak ada ambang baku; patokan umum ±5 bpm di atas baseline pribadi, bertahan beberapa hari, + gejala lain; variasi harian 3–4 bpm normal: https://runnersconnect.net/overtraining-resting-heart-rate/ , https://www.trainingpeaks.com/blog/the-4-signs-of-overtraining
- Nomor darurat: 112 (terpadu, gratis), 119 (gawat darurat medis Kemenkes); bisa beda per daerah: https://kabar24.bisnis.com/read/20240604/243/1770659/daftar-nomor-panggilan-darurat-di-indonesia-112

### 4.10 Cuaca ✅

Ditampilkan di kartu pagi & Rencana hari H, untuk rentang jam gowes pengguna: suhu, heat index, peluang hujan, petir, angin, **kualitas udara (US AQI)**.

| Kondisi | Respon coach (usul + tombol konfirmasi) |
|---|---|
| Heat index 32–39°C | Sarankan lebih pagi, tambah minum & elektrolit, persingkat sesi berat |
| Heat index ≥39°C | Pindah jam lebih sejuk atau ganti hari/istirahat |
| Hujan ringan | Tetap jalan + tips keselamatan (lampu, rem, ban, jarak) |
| Hujan lebat / petir | Pindahkan sesi (urutan di bawah) |
| US AQI 151–200 | Persingkat / turunkan intensitas |
| US AQI >200 | Jangan gowes outdoor |

| Aturan | Keputusan |
|---|---|
| Urutan alternatif (tanpa indoor) | **Jam lain hari yang sama → tukar dengan hari lain → istirahat** |
| Penilaian kepatuhan saat panas | **Dilonggarkan**: heat index ≥32°C → "terlalu keras" dinilai juga dari rasa ride & durasi; coach jelaskan HR naik karena panas (melengkapi § 4.4) |
| Waktu cek | **Malam sebelumnya + pagi**, notifikasi template tanpa AI |
| Fueling saat panas | Porsi cairan & elektrolit ditambah (§ 4.5) |
| Sumber data | Kandidat: Open-Meteo (cuaca + air quality, tanpa key). **Gratis hanya non-komersial** → saat jadi produk perlu paket komersial atau alternatif (mis. BMKG). Diputuskan di § 6 |

Fakta riset (2026-12-21, 4.10):
- Open-Meteo: free tier non-komersial (±10.000 panggilan/hari), komersial wajib paket berbayar; data CC BY 4.0: https://open-meteo.com/en/terms , https://open-meteo.com/en/pricing , https://open-meteo.com/en/docs/air-quality-api
- Heat index NWS: waspada 27–32°C, sangat waspada 32–39°C, bahaya 39–51°C, sangat bahaya ≥52°C; dihitung di tempat teduh, matahari langsung bisa ±8°C lebih tinggi: https://www.weather.gov/hgx/TemperatureHazardDashboard , https://blogs.cornell.edu/heat/?p=394

## 5. Prioritas & tahapan rilis ✅

| Rilis | Untuk | Tujuan |
|---|---|---|
| **R0 — MVP** | Pemilik saja | Buktikan inti coach: program, insight pasca-ride, fueling, chat, keselamatan |
| **R1 — Klub** | Pemilik + teman via undangan | Multi-user, motivasi (gamifikasi), kenyamanan |
| **R2 — Produk** | Publik | Pendaftaran, pembayaran, legal, data komersial |

| Fitur | Rilis |
|---|---|
| Onboarding inti (profil, skrining, target, jadwal, kalibrasi) + koneksi intervals.icu (§ 4.1) | R0 |
| Kartu Hari ini, metrik ringkas + link intervals.icu (§ 4.2) | R0 |
| Program adaptif hybrid + aturan penyesuaian (§ 4.3) | R0 |
| Insight pasca-ride, kepatuhan, rasa ride (§ 4.4) | R0 |
| Fueling level Standar, tabel terkurasi, Stok fueling saya (§ 4.5) | R0 |
| Chat, kartu aksi, memori coach (§ 4.6) | R0 |
| Keselamatan 3 level + disclaimer (§ 4.9) | R0 |
| Cuaca & AQI, push notification (§ 4.10, § 3) | R0 |
| Undangan, multi-user data terpisah, kuota chat | R1 |
| Gamifikasi: avatar, XP, misi, lencana, rapor (§ 4.7) — **XP dihitung mundur dari riwayat sejak R0** | R1 |
| Bahasa Inggris + pilihan nada coach | R1 |
| Upload FIT/GPX, hapus akun & data | R1 |
| Persiapan event + level fueling Terlatih (§ 4.8, § 4.5) | R1 |
| Pengguna <18 dengan izin wali (§ 4.9) | R2 |
| Pendaftaran bebas, pembayaran, API cuaca komersial, kepatuhan UU PDP penuh | R2 |

Syarat arsitektur dari keputusan ini: R0 sudah harus **menyimpan riwayat program & penilaian kepatuhan per sesi**, agar XP R1 bisa dihitung mundur.

### Ditunda (di luar R0–R2 / belum dijadwalkan)

| Fitur | Alasan |
|---|---|
| Integrasi Strava | Larangan AI di Strava API Policy (riset 2026-10, cek ulang di § 6) |
| Mode tanpa intervals.icu | Harus membangun ulang perhitungan metrik (§ 4.1) |
| Grafik lengkap di app | Ringkas + link cukup; enhancement bila dibutuhkan (§ 4.2) |
| Timbang sebelum/sesudah (laju keringat) | Dipilih ditunda (§ 4.5) |
| Nutrisi harian / kalori / log makanan | Di luar cakupan (§ 1) |
| Koin / toko avatar | Butuh desain ekonomi + banyak aset (§ 2) |
| Panduan suara saat ride | Pengguna pantau HR sendiri, dinilai pasca-ride (§ 1) |
| Indoor trainer / smart trainer | Tidak dipakai pengguna awal (§ 1) |
| Tes kebugaran terpandu, kartu share WhatsApp, fitur sosial/leaderboard, push workout ke jam, app native/bot | Hipotesis lama; belum dibutuhkan |

## 6. Riset kelayakan ✅ (2026-12-21)

Stack, hosting, model AI & biaya **sengaja tidak diputuskan di sini** → tahap `plan-architecture` setelah PRD.

### Keputusan dari riset

| Aturan | Keputusan |
|---|---|
| Auth intervals.icu | **Daftarkan OAuth app sejak R0** (webhook ride baru hanya untuk OAuth; R1 wajib OAuth). Selama menunggu persetujuan: API key pribadi pemilik + cek berkala (±15 menit; jangan tiap menit) |
| Wellness | Diambil berkala (webhook WELLNESS_UPDATED ada, belum dipakai; dikoreksi 2026-12-22) |
| Form % | Dihitung sendiri: (CTL − ATL) / CTL × 100 (API tidak menyediakan) |
| Program di kalender intervals.icu | **Tidak — program hanya di app** (izin OAuth lebih sedikit). Secara teknis bisa (CALENDAR:WRITE) bila nanti dibutuhkan |
| Privasi & AI | Kebijakan privasi wajib menjelaskan pemrosesan oleh AI eksternal & transfer data (API Terms §10.4) + persetujuan eksplisit pengguna (UU PDP, data kesehatan = data spesifik). App tidak diposisikan sebagai layanan medis (§10.4) |
| UU PDP per rilis | **R0**: kemungkinan dikecualikan (keperluan pribadi). **R1**: dianggap kena → persetujuan eksplisit, kebijakan privasi, hak akses & hapus. **R2**: penuh → DPIA, kemungkinan DPO, notifikasi kebocoran 3×24 jam, aturan transfer lintas negara (PP 33/2026 berlaku 16 Jan 2027) → **konsultasi hukum sebelum R2**; lokasi hosting & LLM diputuskan di arsitektur |
| Skrining kesehatan | Kuesioner sendiri + ditinjau dokter sebelum R1 (§ 4.1) |
| Sensor HR & MTB | Tanya jenis sensor di onboarding; anjurkan chest strap; MTB/gravel pergelangan dinilai longgar (§ 4.2) |
| Saran alarm HR perangkat | **Tidak** (pengguna cukup melihat rentang zona target) |
| Cuaca | **R0/R1: BMKG** (JSON gratis per kelurahan, 3 hari, wajib atribusi BMKG) untuk prakiraan; **Open-Meteo Air Quality** untuk AQI (berlabel perkiraan). R2: minta izin komersial BMKG atau paket komersial Open-Meteo |
| Push iPhone | Onboarding beri panduan "Add to Home Screen" (iOS ≥16.4); notifikasi juga tampil di dalam app sebagai cadangan |
| Pengguna <18 (R2) | Zona HR remaja dari HR maks terukur / rasa ride, **bukan rumus usia** |
| Ketergantungan platform | Risiko diterima untuk R0/R1. Model data dibuat tidak bergantung sumber agar bisa tambah integrasi langsung bila sumber diputus (preseden Garmin Okt 2026) |

### Keputusan penutup (2026-12-21)

| Aturan | Keputusan |
|---|---|
| Retensi data | Disimpan **selama akun aktif**. Putus koneksi / hapus akun → semua data dihapus **≤30 hari**. Chat lama diringkas ke memori coach; isi chat mentah **>12 bulan dihapus**. Dipublikasikan di kebijakan privasi (syarat API Terms intervals.icu §6) |
| Laporan mingguan + program minggu depan | **Minggu ±19.00** (setelah ride akhir pekan masuk); program Senin–Minggu berikutnya siap |
| Target turun berat badan | Program menekankan **volume Zona 2 konsisten**; tren berat (timbangan/input) di bukti progres; coach beri saran umum pola makan **tanpa hitung kalori**; tidak menyarankan ride dalam kondisi sangat lapar |
| Undangan R1 | **Hanya pemilik (admin)** membuat link undangan, **tanpa batas jumlah**. Biaya AI dikendalikan lewat kuota chat (§ 4.6). Catatan: OAuth intervals.icu maks 500 pengguna sebelum harus menghubungi intervals.icu |

### Fakta riset

| Topik | Temuan | Keyakinan | Sumber |
|---|---|---|---|
| intervals.icu API Terms (berlaku 31 Des 2026) | Komersial & app berbayar boleh (§4.1–4.2); AI boleh tanpa persetujuan khusus (§10.3) tapi wajib diungkap (§10.4); multi-user wajib OAuth (§3.1, §8.2); tanpa biaya saat ini (§12.1); data sumber lain tunduk pada aturan sumbernya (§7) | Tinggi (dibaca langsung) | https://www.intervals.icu/api-terms/ |
| OAuth intervals.icu | Daftar di /oauth/apply → status Pending sampai disetujui; scope ACTIVITY/WELLNESS/CALENDAR/…; tanpa refresh token | Tinggi | https://forum.intervals.icu/t/intervals-icu-oauth-support/2759 |
| Webhook | ACTIVITY_UPLOADED/ANALYZED, CALENDAR_UPDATED, SPORT_SETTINGS_UPDATED; hanya OAuth; ~~tidak ada webhook wellness~~ (dikoreksi 2026-12-22: formulir OAuth menyediakan WELLNESS_UPDATED); webhook untuk API key belum ada (Okt 2026) | Sedang-tinggi | https://forum.intervals.icu/t/intervals-icu-api-integration-cookbook/80090 , https://forum.intervals.icu/t/api-upload-a-file-onto-an-existing-activity-and-a-new-activity-webhook-for-api-key-users/132953 |
| Rate limit | OAuth: 100 request/pengguna/hari (maks 500 pengguna); 10/detik per IP; 429 + Retry-After | Sedang (forum) | https://forum.intervals.icu/t/api-access-to-intervals-icu/609 |
| Endpoint | Aktivitas & streams, wellness (ctl, atl, sleepSecs, restingHR, hrv, weight), sport-settings (zona), events (tulis program), upload file | Tinggi | https://intervals.icu/api/v1/docs |
| Integrasi Huawei | Ride dengan GPS & HR (HR ±5 detik), tidur, resting HR, berat, VO2max; riwayat maks 1 tahun; tanpa HRV harian; planned workout ke jam hanya lari/jalan/hiking. Watch Fit 3 tidak disebut namanya → **pemilik tes sendiri** | Tinggi | https://www.intervals.icu/integrations/huawei/ |
| Akurasi HR pergelangan | MTB: MAPE 11–13%, ±20 bpm terlalu rendah, tidak layak; chest strap akurat. Road: tergantung perangkat | Tinggi | https://pmc.ncbi.nlm.nih.gov/articles/PMC10824301 |
| Push PWA iOS | iOS ≥16.4, wajib Add to Home Screen, izin dari tap pengguna | Tinggi | https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ |
| BMKG | JSON prakiraan per kelurahan (adm4), 3 hari / 3 jam, wajib atribusi; izin komersial tidak jelas; tanpa AQI | Sedang | https://www.bmkg.go.id/data/prakiraan-cuaca , https://github.com/infoBMKG/data-cuaca |
| ISPU | Tidak ada API publik resmi | Sedang | https://ejournal.utdi.ac.id/index.php/jiko/article/download/685/pdf |
| Panas & HR | 35°C: HR +11% (±16 bpm) menit 15→45 pada usaha sama (vs +2% di 22°C) | Tinggi (arah), sedang (angka untuk orang Indonesia) | https://openscholar.uga.edu/record/18030/files/lafrenz_andrew_j_200405_ms.pdf |
| UU PDP | Data kesehatan & data anak = data spesifik (Ps 4); persetujuan eksplisit (Ps 20–22); DPIA (Ps 34); DPO (Ps 53); kebocoran 3×24 jam (Ps 46); transfer lintas negara (Ps 56); pengecualian hanya keperluan pribadi/rumah tangga (Ps 2(2)); PP 33/2026 berlaku 16 Jan 2027 (dari ringkasan, belum teks resmi); lembaga pengawas belum terbentuk | Tinggi (UU), sedang (PP) | https://pasal.id/peraturan/uu/uu-27-2022 , https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi |
| Data anak | Anak = <18 (UU 35/2014); wajib persetujuan orang tua/wali (UU PDP Ps 25) | Tinggi | https://peraturan.go.id/files/uu35-2014bt.pdf |
| PAR-Q+ | 7 pertanyaan; boleh difotokopi utuh tanpa diubah; pemakaian di app & terjemahan butuh izin; belum ada versi ID | Sedang | https://eparmedx.com/ |
| Latihan remaja | AAP 2024: cegah overtraining/burnout; rumus HR maks dari usia tidak akurat untuk remaja | Sedang | https://pubmed.ncbi.nlm.nih.gov/38247370/ , https://pmc.ncbi.nlm.nih.gov/articles/PMC7524041 |
| Strava | API Policy §5.3 (1 Jun 2026) melarang data Strava untuk aplikasi AI termasuk context window — **terkonfirmasi** | Tinggi | https://www.strava.com/legal/api_policy |
| Garmin | Okt 2026 Garmin memutus aliran data via intervals.icu ke app pihak ketiga tak disetujui | Sedang | https://the5krunner.com/2026/10/14/garmin-api-intervals-third-party-apps/ |
| Kompetitor | Banyak AI coach di atas intervals.icu (Montis, LeCoach, IntervalSync, IcuSync, MCP server). Pembeda: bahasa Indonesia, fokus pemula, gamifikasi, fueling lokal, BMKG/AQI | Sedang | https://forum.intervals.icu/t/yet-another-ai-coach-montis-icu/117856 |

### Keputusan terbuka (untuk PRD / arsitektur)

| # | Pertanyaan | Ke mana |
|---|---|---|
| T1 | Stack, hosting, lokasi data (dalam/luar negeri) | Arsitektur |
| T2 | Model AI, estimasi biaya per pengguna/bulan, angka kuota chat | Arsitektur |
| T3 | Kalibrasi angka: ambang kepatuhan, toleransi lonjakan, ramp CTL, ambang keselamatan, XP & tempo tier, level fueling | Uji coba R0 |
| T4 | Isi tabel gizi terkurasi & daftar produk fueling | PRD / konten |
| T5 | Kuesioner skrining (teks final) + reviewer dokter | Sebelum R1 |
| T6 | Batas usia terendah & mekanisme izin wali | Sebelum R2 |
| T7 | Konsultasi hukum UU PDP (transfer lintas negara, DPO, DPIA) | Sebelum R2 |
| T8 | Izin komersial BMKG / paket Open-Meteo | Sebelum R2 |
| T9 | Ilustrasi avatar: ilustrator vs AI-generated | Desain (R1) |
| T10 | Tes manual pemilik: ride Watch Fit 3 muncul di intervals.icu dengan grafik HR | Sebelum build R0 |

---

## Hipotesis lama (versi 2026-10-06) — arsip

Sudah diuji ulang di § 1–6; bila berbeda, § 1–6 yang berlaku.

- Sumber data: Huawei Health → intervals.icu (integrasi resmi), app membaca via intervals.icu API. Satu pintu untuk semua perangkat.
- Strava tidak dipakai (larangan AI di API Policy).
- Interface web app (PWA), HP + desktop.
- AI dipanggil hemat: ride baru (webhook), laporan mingguan, chat. Pengingat harian = template tanpa AI.
- Program hybrid: kerangka ilmu latihan + AI menyesuaikan & menjelaskan.
- Metrik berbasis HR (hrTSS/TRIMP, zona LTHR), power opsional.
- Bahasa Indonesia + Inggris.
- Biaya AI ditanggung pemilik dengan batas per pengguna; akses via undangan.
- Ditunda: Strava, tes kebugaran terpandu, kartu share WhatsApp, fitur sosial, push workout sepeda ke jam, app native/bot, monetisasi.
- Keputusan terbuka lama: O1 Huawei sync ke Strava + intervals.icu bersamaan; O2 OAuth vs API key intervals.icu; O3 stack & hosting; O4 model AI & biaya; O5 API cuaca; O6 batas tanggung jawab kondisi kesehatan; O7 batasan Huawei Health Kit terkait AI.
- Saran lama: coba prototype gratis Claude + intervals.icu MCP server.

## Fakta riset (sumber, per 2026-10; verifikasi ulang bila dipakai untuk keputusan)

- Strava API Policy §5.3 larangan AI (berlaku 1 Jun 2026): https://www.strava.com/legal/api_policy
- Strava single-player mode & rate limit: https://developers.strava.com/docs/getting-started/ , https://developers.strava.com/docs/rate-limits/
- intervals.icu integrasi Huawei (aktivitas, wellness: tidur, resting HR, berat, VO2max; HR tiap 5 detik; riwayat maks 1 tahun; tanpa HRV harian; wajib aktifkan "3rd Party Services → Health Service Kit"; hanya upload planned run/walk/hike ke jam): https://forum.intervals.icu/t/huawei-support-available/120529
- Health Sync (alternatif, riwayat tanpa batas): https://forum.intervals.icu/t/health-sync-now-supports-intervals-icu/92287
- intervals.icu Open API (OAuth/API key, webhook, wellness, planned workouts): https://www.intervals.icu/features/open-api/
- Data dari Strava tidak tersedia via intervals.icu API: https://forum.intervals.icu/t/using-data-from-garmin-connect-not-strava-for-api-calls/117909
- Metrik TSS/IF/NP, CTL/ATL/TSB, hrTSS: https://www.trainingpeaks.com/learn/articles/glossary-of-trainingpeaks-metrics/ , https://www.trainingpeaks.com/learn/articles/training-with-tss-vs-hrtss-whats-the-difference/
- Kompetitor AI di atas intervals.icu: Montis.icu, IntervalSync (https://intervalsync.icu/), intervals MCP server (https://github.com/mvilanova/intervals-mcp-server)
