---
title: Ulasan ride yang terasa seperti pelatih
domain: shared
type: analysis
status: arah dari pemilik 2026-12-29: tiga bagian tetap, data dimaksimalkan; tahap 1, 2, dan 3 disetujui; keputusan terbaru di § 13
---

# Ulasan ride yang terasa seperti pelatih

Riset 2026-12-29, tanpa perubahan kode. Semua data ride di sini karangan.

## Ringkasan

1. **Penyebab utama: AI hanya boleh menceritakan ulang.** Mesin aturan menulis kalimat jadinya, lalu AI diminta mengulangnya dengan tambahan angka. Hasilnya templat yang ditempeli angka.
2. **Layarnya sudah menampilkan angka itu**, jadi ulasan terasa mengulang. Ini juga keluhan yang paling sering muncul soal Strava dan Garmin.
3. **Mengganti prompt saja tidak cukup dengan model gratis.** Bahasanya lebih luwes, tetapi model mulai mengarang.
4. **Isinya memang itu-itu saja.** Mesin aturan hanya punya 4 kalimat pujian dan 10 saran. Semua sesi santai yang berhasil mendapat pujian yang sama, dan hampir selalu saran yang sama.
5. **Rekomendasi: arah D** (bagian 8), disusun setelah masukan pemilik: tiga bagian tetap, isinya dipilih dari data yang jauh lebih kaya dan tidak mengulang ulasan sebelumnya.

## 1. Keadaan sekarang

Delapan ulasan dibuat lewat `draftInsight` dan combo `pacey`: 4 skenario, masing-masing 2 kali, nada santai. Yang menjawab adalah `gpt-oss-120b` dan `gemini-3.5-flash-lite`. Sampelnya kecil, jadi angkanya petunjuk, bukan statistik.

| Hipotesis | Hasil | Bukti |
|---|---|---|
| Prompt menyuruh menceritakan ulang kesimpulan mesin | **Terbukti, penyebab utama** | `server/ai/insight-prompt.ts`: "Tugasmu menceritakannya ulang". Saran di 8 dari 8 ulasan diawali kalimat templat, hampir kata per kata |
| Bentuk selalu tiga bagian | **Bukan masalah menurut pemilik**; isinya yang masalah | Kunci JSON dan `CoachPanel.tsx` tetap: penilaian, "Yang bagus.", "Satu hal yang diperbaiki". Ride yang sempurna pun harus punya hal yang diperbaiki |
| Larangan dan pemeriksa terlalu ketat | **Sebagian** | 3 dari 8 ulasan ditolak pada percobaan pertama. Keempat penolakan saran memuat titik koma, yang dianggap saran kedua. "Sesuai porsi yang direncanakan" juga ditolak. Pemeriksa membuat kalimat aman menang, tetapi bukan sumber kekakuannya |
| Templat sering tampil tanpa disadari | **Belum bisa dipastikan** | Di uji ini hanya 1 dari 24 bagian memakai templat. Sebelumnya bisa lebih sering: uji 2026-12-25 mencatat 35 dari 48 lolos dengan kode lama, terutama karena jatah gratis habis. Selain itu, notifikasi "Ulasan ride-mu siap" tetap dikirim saat percobaan pertama gagal, dan bagian yang diganti templat tidak ditandai di layar. Angka produksinya tidak diperiksa |
| AI tidak tahu riwayat, tujuan, atau sesi berikutnya | **Terbukti** | `buildInsightPrompt` hanya mengirim ride hari itu. Ride serupa ditulis mesin di Detail, sesi berikutnya di kartu lain |
| Pilihan isinya terlalu sedikit (dari masukan pemilik) | **Terbukti, penyebab utama** | `server/rules/insight.ts`: `praise` punya 4 kalimat, `advise` 10. Jam ride, ride sebelumnya, dan ulasan sebelumnya tidak ikut menentukan |
| Model gratis membatasi | **Terbukti untuk prompt yang lebih bebas** | Lihat bagian 2 |

Contoh yang paling jelas, sesi terlalu berat: "…kamu berada 6 menit di zona 1, 18 menit di zona 2, 24 menit di zona 3, dan 10 menit di zona 4." Semua angkanya benar dan lolos pemeriksa, tetapi pesannya, "ini terlalu berat untuk hari santai", hilang.

**Kenapa dulu dibuat begini:** pada 2026-12-25, saat AI bebas menyimpulkan sendiri, 9 dari 24 ulasan isinya salah atau tidak berdasar (`docs/shared/plan/sprint-checklist.md`). Aturan "ceritakan ulang" memperbaikinya, dengan harga kekakuan ini. Usulan apa pun tidak boleh mengembalikan masalah itu.

## 2. Uji prompt yang lebih bebas

Dua prototipe di luar repo: prinsip menulis dan dua contoh gaya, bukan daftar larangan. Mesin aturan mengirim **maksud**, bukan kalimat jadi. 16 jawaban (8 bentuk tiga bagian, 8 bentuk satu pesan), tanpa pemeriksa kalimat.

- **Membaik:** "Untuk ride panjang 90 menit hari Sabtu besok, pakai patokan yang sama ya: pastikan kamu masih bisa ngobrol sepanjang jalan."
- **Mengarang:** "meski hari sibuk", "kebanyakan ngebut", "stamina kamu sudah mulai terbiasa", dan 45 menit untuk ride 47 menit.
- **Bocor atau rusak:** "Keputusan mesin memang menunjukkan…", "kamupegang", dan satu kunci JSON salah nama.
- **Tetap generik:** banyak yang dibuka dengan "Kamu berhasil…" atau "Hebat…".

Akibatnya untuk pilihan model: saran di `docs/shared/plan/pilihan-model-ai.md` (Groq berbayar) memakai **model yang sama**. Itu memperbaiki privasi dan jatah, bukan gaya bahasa. Model berbayar lain belum diuji.

## 3. Yang dilakukan aplikasi lain

| Aplikasi | Fakta dari sumber |
|---|---|
| Strava Athlete Intelligence | [T3, 16 Des 2026](https://www.t3.com/active/strava-athlete-intelligence-replacement-conversational-ai-1226): diganti mulai Januari 2027 dengan percakapan yang memakai riwayat dan tujuan, dan mengingat obrolan sebelumnya. CEO-nya mengakui satu gaya ringkasan untuk pemula dan atlet mahir adalah kesalahan. [Cycling Weekly](https://cyclingweekly.com/news/strava-says-its-new-ai-feature-is-not-a-novelty-but-i-think-its-pointless): dikritik hanya merangkum data yang sudah tampil dan tidak tahu tujuan penggunanya. [Lifehacker, lewat Pipedot](https://pipedot.org/6ZBK1): keluhan serupa. Sebaliknya, [AWS](https://aws.amazon.com/solutions/case-studies/strava-case-study/) mencatat lebih dari 80% pemberi masukan merasa terbantu (klaim vendor) |
| Garmin Active Intelligence | [Android Central, Mar 2025](https://www.androidcentral.com/wearables/garmin/garmin-connect-plus-in-depth-hands-on-much-more-than-an-ai-unfortunately): mengulang info yang sudah ada di grafik, dan kadang mengulang dirinya sendiri |
| WHOOP Coach | [Gadgets & Wearables, Nov 2026](https://gadgetsandwearables.com/2026/11/22/whoop-ai-coach-getting-worse/): keluhan soal lupa konteks dan detail karangan. [Forum WHOOP](https://www.community.whoop.com/t/the-new-whoop-coach-feels-very-different-and-not-in-a-good-way/15960): satu pengguna lama merasa nadanya mencari-cari kekurangan. [Gear Patrol](https://www.gearpatrol.com/fitness/whoop-ai-reddit-user-feedback-pros-cons/): yang dipuji antara lain perbandingan dengan sesi lalu |
| Runna | [Bantuan Runna](https://support.runna.com/en/articles/10494265-what-is-the-workout-insights-feature): membandingkan rencana dan hasil, yang bagus dan yang bisa diperbaiki, kemajuan, dan motivasi. **Tidak dibuat untuk lari bebas** |
| TrainerRoad | [Bantuan TrainerRoad](https://support.trainerroad.com/hc/en-us/articles/4404884465563-Post-Workout-Surveys): bertanya "seberat apa rasanya?". Pertanyaan kedua soal sebabnya hanya muncul bila datanya menunjukkan kesulitan |
| Humango | [Satu ulasan pengguna](https://fueledbylolz.com/2024/08/28/humango-review/) menyebut umpan balik dari datanya, tanpa rincian. Tidak cukup untuk ditiru |
| intervals.icu | [Forum](https://forum.intervals.icu/t/any-reviews-or-comparisons-of-the-wealth-of-ai-tools-for-intervals/123739?page=3): beberapa alat AI buatan pihak ketiga, pendapat terbelah. Hanya cuplikan hasil pencarian yang dibaca |
| Pelatih lari buatan sendiri | [Adam Gordon Bell, SCaLE 23x 2026](https://www.socallinuxexpo.org/sites/default/files/2026-03/SCaLE-23x-I-Built-an-AI-Running-Coach-Adam-Gordon-Bell.pdf): memakai GPT-OSS 120B di Groq, **model pertama PACEY juga**. Ia mengganti aturan kaku dengan prinsip dan contoh, nadanya seperti pelatih mengirim pesan ke teman, 2-3 kalimat, dan menyimpan catatan penggunanya |

## 4. Cara pelatih manusia memberi umpan balik

- [Carpentier & Mageau 2016](https://selfdeterminationtheory.org/wp-content/uploads/2016/11/2016_Carpentier_Mageau_JofSportExePsych.pdf): 49 atlet, 534 catatan setelah latihan. Koreksi yang baik berempati, memberi pilihan solusi, bertujuan jelas dan terjangkau, tidak menilai orangnya, disertai tips, dan bernada hormat. Mutu koreksi berkaitan dengan motivasi dan rasa percaya diri. **Banyaknya** koreksi justru berkaitan dengan rasa mampu yang lebih rendah. Pujian yang baik **menggambarkan** perbuatannya, bukan sekadar memuji. Batasnya: 94% peserta perempuan, rata-rata 15 tahun, kebanyakan renang indah, dan hasilnya hubungan, bukan sebab-akibat.
- [Jason Koop, CTS](https://trainright.com/power-of-subjective-feedback-athlete-training/): menilai latihan dimulai dari "bagaimana rasanya?", baru data (pendapat pelatih).

## 5. Membuat tulisan AI lebih alami

- [Reinhart dkk.](https://arxiv.org/html/2410.16107v2): model yang dilatih mengikuti instruksi punya gaya padat dan penuh kata benda, walau diminta meniru gaya teks aslinya. Diuji dalam bahasa Inggris.
- [Wang dkk. 2025](https://arxiv.org/html/2509.14543v1): lima contoh tulisan jelas membantu dibanding tanpa contoh, tetapi menambah jumlahnya hampir tidak menolong. Gaya informal tetap sulit ditiru.
- [Panduan Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices): 3-5 contoh beragam, dan sebutkan apa yang harus dilakukan, bukan yang dilarang. [Panduan Google](https://aistudio.google.com/docs/prompting-strategies) juga menyarankan contoh.

## 6. Penilaian saya

Bagian ini kesimpulan, bukan kutipan. Ulasan terasa seperti pelatih bila:

1. Dimulai dari **arti** ride-nya, bukan rekap, dengan paling banyak dua angka.
2. Menanggapi **rasa ride** yang diisi pengguna.
3. Menyambung ke **sebelum dan sesudahnya**.
4. Bentuknya boleh berubah, dan ride yang bagus tidak dicari-cari salahnya.
5. Jujur saat data tidak cukup.

## 7. Contoh sebelum dan sesudah

"Sekarang" adalah keluaran asli jalur saat ini. **A dan B ditulis tangan oleh Claude sebagai sasaran gaya, bukan keluaran model gratis.** Faktanya sama, dan B memakai tambahan data dari bagian 8.

### Sesi sesuai
Santai 60 menit, dijalani 62 menit, 86% di zona target, rasa "pas". Ride serupa 5 hari sebelumnya 55 menit. Berikutnya ride panjang Sabtu.

- **Sekarang:** Waktu gowesmu 62 menit, sudah memenuhi rencana, dan 86% waktu tercatat di zona target. **Yang bagus.** Kamu menahan diri untuk tetap santai, terbukti dengan 39 menit di zona 2 dan 14 menit di zona 1, yang memang membangun daya tahan. **Satu hal yang diperbaiki.** Di sesi santai berikutnya, pakai patokan yang sama: kamu masih bisa ngobrol tanpa terengah, jadi pertahankan kecepatan yang membuat napas tetap ringan.
- **A:** Ini sesi santai yang benar, dan kamu sendiri bilang rasanya pas. **Yang bagus.** Kamu betah pelan sampai selesai. Itu yang membangun daya tahan. **Satu hal yang diperbaiki.** Nggak ada yang perlu diubah. Pegang terus patokannya: masih bisa ngobrol.
- **B:** Nah, begini sesi santai yang benar. Kamu betah pelan selama 62 menit, lebih lama dari ride serupa sebelumnya, dan rasanya tetap pas. Pelan begini yang menyiapkanmu buat ride panjang Sabtu. **Buat Sabtu:** pakai patokan yang sama. Selama masih bisa ngobrol, berarti pas.

### Sesi terlalu berat
Santai 60 menit, dijalani 58 menit, 34 menit di atas zona santai, rasa "berat". Berikutnya tempo hari Kamis.

- **Sekarang:** Waktu gowesmu 58 menit, sudah memenuhi rencana; dari menit yang terekam, kamu berada 6 menit di zona 1, 18 menit di zona 2, 24 menit di zona 3, dan 10 menit di zona 4. **Yang bagus.** Kamu menjalani porsi waktu yang direncanakan sampai selesai, yaitu 58 menit, jadi kebiasaan ini bikin tubuhmu terbiasa dengan durasi yang diinginkan. **Satu hal yang diperbaiki.** Di sesi santai berikutnya, turunkan gigi lebih awal dan pelankan sampai kamu bisa ngobrol tanpa terengah.
- **A:** Waktunya dapat, tapi ini terlalu berat untuk hari santai. Pantas rasanya berat. **Yang bagus.** Kamu tetap menyelesaikannya. **Satu hal yang diperbaiki.** Pindah ke gigi ringan lebih awal. Begitu susah ngobrol, pelankan.
- **B:** Waktunya dapat, tapi ini bukan lagi hari santai: 34 menit di atas zona santai, dan kamu sendiri bilang rasanya berat. Sesekali nggak apa-apa. Cuma kalau hari santai ikut berat, kamu datang ke tempo hari Kamis dengan kaki yang sudah capek. **Lain kali:** pindah ke gigi ringan lebih awal. Begitu susah ngobrol, pelankan.

### Ride bebas
95 menit, 31,2 km, rasa "pas". Berikutnya sesi santai Selasa.

- **Sekarang:** Ride ini di luar sesi program, dengan total waktu 95 menit dan jarak 31,2 km yang bebannya tetap dihitung. **Yang bagus.** Kamu tetap meluangkan waktu untuk gowes selama 95 menit, dan kebiasaan itu yang paling penting. **Satu hal yang diperbaiki.** Mulai 10 menit pertama lebih pelan, supaya badanmu panas dulu sebelum masuk ritme dan kayuhanmu terasa lebih ringan.
- **A:** Ride bebas yang enak: 95 menit dan rasanya masih pas. **Yang bagus.** Kamu gowes karena memang mau, bukan karena jadwal. **Satu hal yang diperbaiki.** Kalau mau selama ini lagi, 10 menit pertama pelan dulu.
- **B:** 95 menit di luar jadwal, dan rasanya masih pas. Asyik. Ride begini tetap masuk hitungan bebanmu, jadi Selasa kita balik ke yang santai. **Lain kali:** kalau mau selama ini lagi, 10 menit pertama pelan dulu.

### Rekaman detak bolong
Santai 45 menit, dijalani 47 menit, detak terekam 29 menit, rasa "ringan". Berikutnya sesi santai Kamis.

- **Sekarang:** Waktu gowesmu memenuhi rencana hari itu. Dari 29 menit di ride ini yang detaknya terekam, paling lama di Zona 2 yaitu 17 menit. **Yang bagus.** Kamu menjalani 47 menit itu sampai selesai sesuai yang direncanakan. **Satu hal yang diperbaiki.** Sebelum berangkat, pastikan sensor detak jantung menempel rapat dan sudah terbaca agar rekamannya akurat.
- **A:** Waktunya dapat, dan katamu rasanya ringan. Soal detak, rekamannya bolong, jadi aku nggak mau menebak. **Yang bagus.** Kamu menyelesaikan waktunya. **Satu hal yang diperbaiki.** Sebelum berangkat, cek sensornya sudah menempel rapat dan terbaca.
- **B:** 47 menit beres, dan katamu rasanya ringan. Memang begitu seharusnya sesi santai. Detakmu cuma terekam 29 menit, jadi soal zona aku nggak mau menebak. **Sebelum Kamis:** cek sensornya sudah menempel rapat dan terbaca.

## 8. Arah perbaikan

Di semua arah: label, angka, saran, dan keselamatan tetap dari mesin aturan, tanpa nasihat medis.

| | A. Perbaiki suaranya | B. Satu pesan pelatih | C. Pelatih yang bertanya dan ingat |
|---|---|---|---|
| Isi | Tiga bagian tetap, semua kalimat ditulis ulang | Satu pesan 2-4 kalimat dan satu saran, menyambung ke rasa ride, ride serupa, sesi berikutnya | B, ditambah satu pertanyaan sekali tap saat datanya janggal ("Yang bikin berat apa?"), dan jawabannya diingat di ulasan berikutnya |
| Untung | Paling kecil, layar tetap | Menjawab penyebab utamanya: ada arti dan kesinambungan | Paling mirip pelatih sungguhan |
| Rugi | Bentuknya tetap formulir | Layar dan briefnya berubah. Bila memakai AI, pemeriksanya disesuaikan | Tabel baru dengan RLS, dan bisa terasa cerewet |
| PRD | Tidak berubah. "Nggak ada yang perlu diubah" perlu tafsiran BR-INS-07 | § 8.4 dan FR-INS-02 (bagian 1-3 menjadi satu pesan). BR-INS-07 tetap | Seperti B, ditambah FR baru dan retensi data |
| Data baru ke AI | Tidak ada | Hanya bila AI ikut menulis: durasi dan jarak hari ride serupa, jenis dan hari sesi berikutnya. **Butuh persetujuan pemilik**, serta perubahan arsitektur § 3.4 dan `/privasi` (NFR-PRV-02) | Seperti B, ditambah jawaban pengguna |

**Siapa yang menulis**, terpisah dari arah di atas:

| Penulis | Untung | Rugi |
|---|---|---|
| Kalimat tulisan tangan dengan beberapa variasi per situasi | Tidak bisa mengarang, gratis, langsung jadi, tetap ada saat AI mati | Lama-lama berulang |
| Model gratis dengan prompt baru | Lebih bervariasi | Mengarang di uji bagian 2, jadi pemeriksanya harus tetap ketat |
| Model berbayar lain | Mungkin lebih alami | Belum diuji, dan bertentangan dengan keputusan "tidak perlu berbayar dulu" |

Kalimat tulisan tangan tidak terbuang bila AI dipakai lagi: ia menjadi contoh gaya dan cadangannya.

### D. Tiga bagian tetap, isinya mengenal kamu (rekomendasi)

Mesin aturan menyiapkan beberapa **bahan** yang pasti benar untuk tiap bagian, diurutkan dari yang terpenting. AI memilih satu yang paling khas dan belum dipakai di ulasan terakhir, lalu menulisnya. AI tidak mencari kesimpulan sendiri, jadi masalah 2026-12-25 tidak dibuka lagi. Bila AI mati, bahan teratas tampil sebagai kalimat tulisan tangan.

| Data yang sudah ada di PACEY | Bahan yang bisa dibuat |
|---|---|
| Jam mulai dan selesai | Ride selesai larut malam: ingatkan soal tidur |
| Ride sebelumnya dan jumlah ride minggu itu | Lebih lama dengan rasa yang sama, ride terlama dalam 4 minggu, rutin berapa kali |
| Hasil sesi sebelumnya | Sudah dua sesi santai berturut-turut terlalu berat, atau saran terakhir berhasil dijalankan |
| Sesi berikutnya | "Sabtu ride panjang, jadi…" |
| Rasa ride dibanding detak jantung | Terasa ringan padahal detaknya tinggi, atau sebaliknya |
| Tidur, detak istirahat, kelelahan | Tidurnya pendek, jadi wajar terasa berat |
| Cuaca saat ride, target latihan | Panas menaikkan detak; kaitan dengan targetnya |

Contoh tulisan tangan, dua sesi santai 62 menit yang sekarang mendapat isi yang sama:

- **Pagi:** Sesi santai yang benar, dan rasanya juga pas. **Yang bagus.** Kamu 7 menit lebih lama dari ride serupa 5 hari sebelumnya, dan rasanya tetap pas. **Satu hal yang diperbaiki.** Sabtu ada ride panjang. Pakai patokan "masih bisa ngobrol" dari menit pertama.
- **Selesai 23.42:** Latihannya dapat, santainya juga dapat. **Yang bagus.** Semalam itu kamu tetap menahan diri. Itu pilihan yang tepat. **Satu hal yang diperbaiki.** Selesai 23.42 bikin tidurmu mepet, padahal badan pulih waktu tidur. Kalau bisa, mulai lebih awal atau pendekkan ride-nya.

**Soal ride malam:** buktinya tidak hitam-putih. [Stutz dkk. 2019](https://pubmed.ncbi.nlm.nih.gov/30374942/) menyimpulkan olahraga malam umumnya tidak mengganggu tidur, kecuali mungkin latihan berat yang selesai ≤1 jam sebelum tidur. [Leota dkk. 2025](https://doaj.org/article/1dc9d3e0ebdf4b1d95d11eb0012ccbf7) menemukan latihan yang makin larut dan makin berat berkaitan dengan tidur yang lebih lambat dan lebih pendek. Keduanya hanya dibaca lewat cuplikan hasil pencarian. Jadi ulasannya cukup mengingatkan soal jam tidur, lebih tegas bila ride-nya berat, dan tidak menyebutnya berbahaya. Batas jamnya masuk `config_value` (T3).

**Dampak:** FR-INS-02, § 8.4, dan BR-INS-07 tetap. Yang baru: aturan "tidak mengulang ulasan terakhir", aturan ride larut malam, dan daftar data ke AI di arsitektur § 3.4 dan `/privasi`. Data tidur dan detak istirahat baru untuk ulasan, walau Coach di chat sudah menerimanya. Layar tidak berubah.

Rincian bahannya ada di bagian 10.

**Risiko:** prototipe D belum diuji dengan AI karena router lokal tidak bisa dihubungi saat riset. Uji bagian 2 menunjukkan model gratis bisa mengarang, jadi pemeriksa angka dan kalimat tetap dipakai, dan D harus lolos uji beberapa skenario sebelum dibangun.

## 9. Pilihan pemilik

Jawaban 2026-12-29:

- Tiga bagian **dipertahankan**. Yang mengganggu: isinya monoton dan "Tidak kenal aku", sampai terasa bukan dinilai pelatih.
- AI tetap menulis, dan data yang ada **dimaksimalkan** untuknya. Contoh dari pemilik: jam ride, misalnya 23.30 terlalu malam karena tidur harus dijaga.
- Soal mengirim ride serupa dan sesi berikutnya ke AI: "maksimalkan".

Jawaban lanjutan 2026-12-29: ride malam hanya contoh; semua bahan yang berguna dimaksimalkan, daftar datanya boleh diperluas asalkan halaman privasi diubah, dan data sepeda beserta bobotnya ditambahkan. Riset dan rekomendasi dulu, lalu dibahas.

**Keputusan 2026-12-29: pemilik menyetujui tahap 1, 2, dan 3** di bagian 10, termasuk pertanyaan sekali tap. Gaya kalimatnya dinilai pemilik dari hasil uji AI sebelum tahap 1 dibangun.

## 10. Bahan untuk AI: wajib, sebaiknya, terbaik

Riset lanjutan 2026-12-29 atas permintaan pemilik: maksimalkan data, efektif dan efisien, dan tambah data sepeda.

**Prinsip efisien:** jangan mengirim semua angka mentah ke AI. Mesin aturan membaca semuanya, membuat bahan jadi, lalu mengirim beberapa yang paling penting untuk ride itu. Tetap satu panggilan AI per ulasan, dan angka karangan lebih mudah dicegah.

### Wajib: datanya sudah tersimpan, tidak perlu isian baru

| Bahan | Asal | Contoh pemakaian |
|---|---|---|
| Jam mulai dan selesai | `activity.start_at`, `elapsed_time_s` | Selesai larut malam, atau berangkat siang saat terik |
| Tren: ride serupa, minggu ini, 4 minggu | `activity` | "Ride terlama bulan ini" |
| Ulasan dan saran terakhir | `insight.sections` | Tidak mengulang, dan menagih: "minggu lalu kepancing, kali ini nggak" |
| Beberapa hasil sesi terakhir | `session_assessment` | Dua kali berturut-turut terlalu berat |
| Sesi berikutnya dan fase program | `session`, `program_week` | "Kamis tempo, jadi simpan kakimu" |
| Rasa ride dibanding detak | `activity.rpe`, zona | Terasa ringan padahal detaknya tinggi |
| Elevasi | `activity.elevation_m`, sudah diambil tetapi belum dipakai ulasan | Rute menanjak, wajar lebih lambat |
| Panas saat ride | `activity.heat_index_c` | Panas menaikkan detak |
| Berhenti di jalan | `elapsed_time_s` dibanding `moving_time_s` | Dikayuh terus atau banyak berhenti |
| Target latihan dan event | `goal`, `event` | Dikaitkan dengan alasan kamu berlatih |

### Sebaiknya: pekerjaan kecil sampai sedang

| Bahan | Yang perlu ditambah | Catatan |
|---|---|---|
| Tidur, detak istirahat, kesegaran | Hanya disambungkan ke ulasan | Menjelaskan kenapa terasa berat. Bukan diagnosis |
| **Sepeda yang dipakai dan bobotnya** | Fitur baru, lihat di bawah | Membandingkan ride dengan adil |
| Detak paruh pertama dan kedua | Dihitung dari grafik yang sudah tersimpan | Hanya petunjuk. [TrainingPeaks](https://www.trainingpeaks.com/blog/aerobic-endurance-and-decoupling/): ukuran resminya butuh kecepatan atau tenaga, bukan detak saja, di usaha yang stabil |
| Kadens, suhu, dan angin | Kolom tambahan dari intervals.icu | [Daftar kolom di forum](https://forum.intervals.icu/t/server-side-data-model-for-scripts/25781). Kadens hanya ada bila ada sensornya. Dokumennya lama, jadi perlu dicek ke API |

### Terbaik: paling mirip pelatih

| Bahan | Kenapa |
|---|---|
| **Satu pertanyaan sekali tap, hanya bila datanya janggal** | Data memberi tahu apa yang terjadi, bukan kenapa ([TrainingPeaks Coach Blog](https://trainingpeaks.com/coach-blog/what-durability-data-can-not-measure/)). TrainerRoad juga begitu |
| **Mengingat jawabannya** | "Terakhir kamu bilang karena tanjakan" |
| **Menilai saran lama** | Saran berhasil atau tidak, jadi terasa ada yang mengikuti perkembangan |

### Tidak disarankan

- Lokasi dan rute rinci, data per detik, dan jawaban skrining: sensitif dan tidak menambah mutu ulasan.
- Komentar soal berat badan. Angkanya hanya dipakai mesin untuk menghitung beban total.
- Skor buatan jam tangan, dan perubahan harian kecil. [Roadman Cycling](https://roadmancycling.com/blog/cycling-data-analysis-basics-guide) menyebutnya gangguan.
- Judul dan catatan bebas dari intervals.icu untuk tahap awal: bisa berisi nama atau tempat.

### Sepeda dan bobotnya

**Aplikasi lain:** Strava meminta nama, merek, model, jenis, dan bobot, lalu memakai jenis dan bobotnya untuk menghitung tenaga. Bobot opsional di aplikasi ponselnya, dan tiap sepeda bisa jadi bawaan jenis ride tertentu ([Bantuan Strava](https://support.strava.com/en-us/articles/15402143)). intervals.icu punya daftar sepeda, tetapi **tidak punya kolom bobot** ([API](https://intervals.icu/api/v1/docs)), jadi bobot harus disimpan PACEY.

**Seberapa berpengaruh?** Hitungan sendiri dengan rumus fisika, pengendara 70 kg, 120 watt, jarak 10 km, tanpa angin. Anggapannya: barang bawaan 3 kg, ban dan posisi sama. Bukan hasil uji jalan.

| Medan | Sepeda 9 kg | Sepeda 15 kg | Selisih |
|---|---|---|---|
| Datar | 23,6 menit | 23,8 menit | 0,2 menit |
| Tanjakan 3% | 46,2 menit | 48,8 menit | 2,6 menit |
| Tanjakan 6% | 78,3 menit | 83,7 menit | 5,4 menit |

Jadi bobot baru terasa saat menanjak. Yang lebih berguna sehari-hari adalah **tahu sepeda mana yang dipakai**: road dan MTB tidak adil dibandingkan kecepatannya. Bobot tidak mengubah label, karena label memakai durasi dan detak.

**Usulan isian:** nama, jenis, dan bobot (opsional, perkiraan boleh). Sepeda dipilih otomatis dari jenis ride dan bisa diganti di layar ride. Tanpa merek, komponen, atau pengingat servis dulu. AI boleh menyebut bobot hanya untuk ride yang menanjak, dan tidak menyarankan membeli sepeda yang lebih ringan.

### Urutan yang disarankan

1. **Tahap 1: semua bahan Wajib**, ditambah tidur dan kesegaran. Datanya sudah ada, dan ini langsung menjawab "monoton" dan "tidak kenal aku".
2. **Tahap 2: sepeda dan bobot.** Tabel baru dengan RLS, isian di Profil, dan pilihan sepeda di ride. FR-ONB-05 dan arsitektur berubah.
3. **Tahap 3: pertanyaan sekali tap dan ingatan.** Dikerjakan setelah tahap 1 terbukti di ride nyata.

Sebelum tahap 1 dibangun, prototipe diuji pada sekitar 10 ride karangan, termasuk ride sejenis berturut-turut, untuk memeriksa pengulangan dan angka karangan.

**Privasi:** pemilik setuju daftar data diperluas dan halaman `/privasi` diubah. Arsitektur § 3.4 ikut diubah dan `POLICY_VERSION` dinaikkan supaya pengguna menyetujui ulang. Untuk teman klub, syarat model berbayar yang tidak melatih dari data pengguna (NFR-PRV-01) belum terpenuhi, dan data tidur membuatnya lebih penting.

## 11. Hasil uji rancangan tahap 1

Diuji 2026-12-29 lewat router, semua ride karangan. Mesin menyiapkan bahan dan menyaring yang sudah dipakai di ulasan sebelumnya.

| Cara | Hasil |
|---|---|
| Bahan berupa catatan fakta, ditulis `gpt-oss-120b` (10 ride) | **Tidak layak.** 7 dari 10 dibuka dengan "Ride ini berhasil memenuhi…". Satu salah arti: "6 menit lebih sedikit" menjadi "hanya 6 menit di atas zona santai". Dua ride yang terlalu berat tidak lagi mengatakan sesinya kelewat berat untuk hari santai |
| Instruksi diperbaiki, 5 ride | Artinya lebih tepat, tetapi masih kaku. `gemini-3.5-flash-lite` hampir hanya menyalin catatannya |
| Model gratis yang lebih besar | Tidak bisa diandalkan: 1 dari 9 permintaan berhasil, sisanya melewati 55 detik, kuota habis, atau penyedia penuh |
| Bahan berupa **kalimat jadi bergaya pelatih**, 5 ride | **Bagus.** Tetapi kedua model menyalinnya hampir utuh. Perubahan yang ada tidak menambah mutu, dan satu membuat kurang tidur terdengar sebagai sebab yang pasti |

**Kesimpulan:** rasa "pelatih" datang dari kalimat yang ditulis dengan baik dan data yang dipilih dengan tepat, bukan dari model gratis. AI hampir tidak menambah apa-apa di langkah ini.

**Rekomendasi:** mesin memilih bahan dari semua data dan menampilkan kalimat tulisan tangan, dengan beberapa variasi per situasi. AI tetap dipakai di "Tanya coach soal ride ini", dengan bahan yang sama. Untungnya: ulasan langsung jadi tanpa menunggu atau kuota, tidak bisa mengarang, dan data tidur tidak perlu dikirim ke AI untuk ulasan. Ruginya: variasinya terbatas pada yang ditulis, jadi perlu ditambah dari waktu ke waktu. Bila nanti ada model yang lebih baik, ia bisa menulis di atas bahan yang sama.

Dampak ke PRD bila dipilih: FR-INS-02 dan arsitektur § 3.4 berubah, karena ulasan tidak lagi ditulis AI.

Sudah diputuskan, lihat § 13.

## 12. Usulan isi Detail supaya terasa dinilai

Pertanyaan pemilik 2026-12-29. Keadaan sekarang: Detail berisi batas zona, angka beban (sudah tampil di Angka ride), satu perbandingan, dan makan minum. Tidak ada yang menjelaskan **kenapa** ride dinilai begitu.

| Urutan | Bagian | Asal data |
|---|---|---|
| 1 | Kenapa dinilai begini: tiap syarat, hasil, dan batasnya | `session_assessment`, `config_value` |
| 2 | Momen yang diperhatikan: rentang menit paling penting, ditandai juga di grafik detak | `hr_summary` per menit bergerak |
| 3 | Saran terakhir dan hasilnya | `insight.sections`, perlu menyimpan jenis sarannya |
| 4 | Dibanding kebiasaanmu: beberapa ride sejenis, bukan satu | `activity` |
| 5 | Yang ikut berpengaruh: tidur, panas, tanjakan, jam | `wellness`, `activity` |

Dikurangi: angka beban yang dobel, dan batas zona dipindah ke keterangan "Waktu di tiap zona". Makan minum tetap. Baris tanpa data tidak ditampilkan. Sebab di balik sebuah momen tidak ditebak. Layar berubah, jadi brief Insight perlu disetujui dulu. Diganti § 13.

## 13. Keputusan setelah audit

2026-12-29, pemilik menyetujui perubahan dari [audit](../design/audits/ulasan-ride.md): ulasan ditulis tangan dan dipilih mesin, satu nada untuk ulasan, pertanyaan sekali tap didahulukan, dan bobot sepeda ditunda. Rinciannya di [brief layar](../design/briefs/insight-alasan.md), yang menggantikan § 9, § 11, dan § 12 bila berbeda. Berikutnya: pemilik membaca [sepuluh ulasan berurutan](../design/mockups/ulasan-sepuluh.html) sebelum kode dibuat.

## 13. Keputusan

2026-12-29, pemilik: kalimat tulisan tangan yang dipilih mesin aturan, AI hanya di obrolan, dan tahap 1 sampai 3 dirilis sekaligus. Rancangan yang berlaku: [insight-alasan.md](../design/briefs/insight-alasan.md).
