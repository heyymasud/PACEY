---
title: Audit produk dan UX — rancangan ulasan ride dengan alasan penilaian
domain: shared
type: design-audit
---

# Audit rancangan ulasan ride

Tanggal: 29 Desember 2026. Diperiksa sebelum dibangun: [rancangan](../mockups/insight-alasan.html) (tiga contoh, terang dan gelap, 375 × 812, 320 × 640, dan 1280 × 800), [brief barunya](../briefs/insight-alasan.md), [riset](../../analysis/ulasan-coach-alami.md), serta kode aturan dan data yang ada. Semua data ride di sini karangan.

> **Pendapat pengguna di laporan ini adalah simulasi auditor, bukan riset pengguna nyata.** Cara murah mengujinya ada di bagian [Uji murah](#uji-murah-sebelum-membangun).

## Putusan

**Bangun dengan perubahan, dan lebih kecil dari rancangannya.**

- **Arahnya benar.** Alasan penilaian dan Kata coach di atas memang memperbaiki layar sekarang.
- **Keluhannya belum terjawab oleh layar ini.** "Monoton" dan "tidak kenal aku" selesai lewat pemilihan isi yang tidak berulang dan menyambung ke ride sebelumnya. Rancangan menaruh bagian itu di Detail yang tertutup, sedangkan yang terlihat bertambah adalah data.
- **Contoh andalannya memberi saran yang salah alamat** (temuan 1). Jadi aturan memilih isi harus dibuat dan diuji dulu, sebelum layarnya.
- **Kalimat ulasan: tulisan tangan yang dipilih mesin aturan.** AI cukup di "Tanya coach".
- **Tunda** bobot sepeda. **Jangan bangun** daftar "Yang ikut berpengaruh" dan komentar momen yang menebak niat.

## Temuan, urut dampak

Tingkat: **Tinggi** = ulasannya bisa salah, atau tujuannya gagal · **Sedang** = membingungkan atau mengurangi manfaat · **Rendah** = pemolesan.

### 1. Contoh "Terlalu berat" menyarankan hal yang sudah dilakukan (Tinggi)

- **Bukti:** sarannya "Kalau tidurnya kurang, dari awal pelan saja". Di Detail tertulis "10 menit pertamamu memang santai. Beratnya baru datang setelah itu", dan grafiknya setuju. Saran sebelumnya juga "Mulai lebih pelan". Jadi coach mengulang saran yang sudah dijalankan dan terbukti bukan masalahnya.
- **Akibat:** persis keluhan pemilik: berulang dan tidak kenal aku. Bedanya, sekarang buktinya ikut tampil di layar yang sama.
- **Perbaikan:** saran harus lolos dua syarat: cocok dengan **bagian ride yang bermasalah**, dan **bukan saran yang baru saja berhasil dijalankan**. Untuk contoh ini: "Awalnya sudah pelan, itu berhasil. Sekarang jaga setelah menit ke-10: begitu susah ngobrol, turunkan."

### 2. Coach menanggapi rasa ride sebelum pengguna mengisinya (Tinggi)

- **Bukti:** Kata coach berisi "Kamu jujur bilang rasanya berat" dan "rasanya tetap pas". Pilihan rasa ride baru muncul sekitar 1.440 px dari atas, hampir dua layar di bawah Kata coach. Rancangan hanya menggambar keadaan **setelah** diisi. Rasa ride opsional, dan saat layar pertama dibuka dari notifikasi biasanya masih kosong.
- **Akibat:** pembukaan pertama tidak akan sebagus contoh. Setelah pengguna mengetuk, tulisan coach berubah jauh di atas layar dan tidak terlihat. Padahal rasa ride juga dapat mengubah label saat panas atau di MTB dengan sensor pergelangan.
- **Perbaikan:** taruh "Rasanya bagaimana?" tepat di bawah hasil, sebelum Kata coach. Setelah diisi, ringkas menjadi satu baris: "Rasanya: Berat · Ubah". Tulis juga versi Kata coach tanpa rasa ride untuk setiap situasi. Coach tidak boleh menyebut rasa yang belum diisi.

### 3. Yang membuat coach "kenal aku" disembunyikan (Tinggi)

- **Bukti:** "Saran terakhirku" dan "Dibanding kebiasaanmu" ada di Detail, yang tertutup saat dibuka. Posisinya sekitar 2.400 dan 2.550 px dari atas.
- **Akibat:** pengguna yang mengeluh "tidak kenal aku" kemungkinan besar tidak pernah melihat jawabannya.
- **Perbaikan:** jadikan keduanya **bahan utama Kata coach**, bukan bagian baru: "Minggu lalu kepancing setelah menit 10. Kali ini kamu tahan sampai selesai." Detail cukup menyimpan bukti angkanya.

### 4. Tidur disebut sebagai penyebab dengan bukti paling lemah (Tinggi)

- **Bukti:** "Malam sebelumnya kamu cuma tidur 5 jam, jadi wajar kalau terasa lebih berat." Ride yang sama juga terasa 34°C dan menanjak 320 m dari biasanya 110 m, tetapi keduanya hanya ada di Detail. Brief sendiri melarang menyebut sebab yang pasti.
- **Ilmunya:** kurang tidur memang membuat olahraga **terasa** lebih berat ([tinjauan 45 studi, 2025](https://www.frontiersin.org/articles/10.3389/fphys.2025.1544286/full)). Untuk **detak** saat olahraga sedang, buktinya tidak searah: [satu studi 1987](https://pubmed.ncbi.nlm.nih.gov/3569243/) tidak menemukan perubahan, [studi tanpa tidur 60 jam](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6198717/) justru menemukan detak lebih rendah. Semuanya dibaca lewat ringkasan hasil pencarian. Jadi tidur tidak menjelaskan 34 menit di atas zona santai.
- **Akibat:** pengguna diberi alasan yang salah. Kata "cuma" juga terasa menegur dan mengawasi.
- **Perbaikan:** panas boleh dikaitkan dengan detak, karena sudah menjadi aturan PACEY. Tanjakan disebut sebagai fakta rute. Tidur hanya dikaitkan dengan **rasa berat**, bila rasanya memang diisi berat, dan dengan kata "bisa". Kalimat yang lebih jujur: "Rutenya jauh lebih menanjak dari biasanya dan cuacanya panas. Dua-duanya bisa menaikkan detak."

### 5. Kalimat tulisan tangan akan berulang lebih cepat dari dugaan (Tinggi)

Sekarang ada 4 pujian dan 10 saran, tetapi setiap situasi hanya punya satu. Hitungan simulasi 5.000 kali 30 ride, dengan campuran karangan: 45% santai berhasil, 20% santai terlalu berat, sisanya lima situasi lain. Mesin selalu memilih kalimat yang belum dipakai lebih dulu:

| Variasi per situasi | Pengulangan pertama (nilai tengah) | Kalimat ulangan dalam 30 ride |
|---|---|---|
| 1 (sekarang) | ride ke-3 | 24 |
| 4 | ride ke-10 | 12 |
| 8 | ride ke-19 | 6 |
| 12 | ride ke-28 | 2 |

- **Ulasan ke-2:** terasa segar, tetapi belum ada riwayat. "Kebiasaanmu" dan "saran terakhir" kosong.
- **Ulasan ke-10:** titik rawan. Dengan 4 variasi, pengulangan pertama muncul. Saran santai yang sama dengan kata berbeda juga tetap terasa sama.
- **Ulasan ke-30:** kalimat lama tidak masalah bila **faktanya** baru. "Tiga sesi santai berturut-turut berhasil" tetap berarti walau susunannya pernah dibaca.

**Perbaikan:** hitung variasi dari **sudut cerita**, bukan sinonim. Enam sudut cukup: saran lama berhasil atau belum, dibanding kebiasaan, bagian ride yang menentukan, rasa dibanding detak, persiapan sesi berikutnya, dan rutinitas. Aturannya: sudut yang sama tidak dipakai dua ulasan berturut-turut, dan kalimat yang sama tidak dalam delapan ulasan terakhir. Keselamatan dikecualikan dan boleh berulang.

**Jumlah realistis:** sekitar **60 kalimat** untuk rilis pertama. Rinciannya per bagian: 6 untuk santai berhasil, 4 untuk santai terlalu berat, dan 2 untuk lima situasi lain, yaitu 20, dikali tiga bagian. Tambah menjadi sekitar 100 setelah melihat ride nyata. Bila tidak ada kalimat baru yang jujur, tulis lebih pendek.

Pesan yang berulang memang tercatat membuat orang bosan dan berhenti memakai aplikasi kesehatan, misalnya di [studi delapan minggu dengan 54 peserta](https://ic.kaist.ac.kr/files/papers/park2023understanding.pdf). Topiknya pesan mengurangi duduk, bukan ulasan ride, dan hanya ringkasannya yang dibaca.

### 6. Nada dan bahasa melipatgandakan pekerjaan menulis (Tinggi)

- **Bukti:** `server/ai/voice.ts` punya 3 nada dan 2 bahasa. Riset menyebut variasi terbatas, tetapi tidak menyebut hal ini. Enam puluh kalimat menjadi 120 untuk dua bahasa, dan 360 bila semua nada ikut.
- **Akibat:** tanpa keputusan, pengguna Formal mendapat "kelewat berat buat", atau pekerjaannya membengkak.
- **Perbaikan:** ulasan memakai satu nada hangat dan netral dalam dua bahasa. Pilihan nada hanya berlaku di obrolan, dan itu ditulis di Pengaturan. Ini mengubah janji FR-CHT-08, jadi pemilik yang memutuskan.

### 7. Persennya bisa terlihat salah (Sedang)

Brief sudah mengenali dua sebab. Ada tiga lagi di kode:

| Sebab | Contoh yang dilihat pengguna | Sudah di brief? |
|---|---|---|
| Lonjakan pendek ditoleransi | Hasil "76%", padahal jumlah zona santainya 64% | Ya |
| Panas dan rasa ringan atau pas | Hasil "100% santai", padahal grafiknya banyak Zona 3 | Ya |
| Pembaginya berbeda: hasil memakai semua waktu bergerak, tabel zona hanya waktu yang detaknya terekam | Selisih kecil tanpa penjelasan, walau rekamannya dianggap baik | **Belum** |
| Beberapa ride sehari: hasil dari semua ride, grafik dan zona dari ride ini saja | "Santai 80%" di atas grafik yang hampir seluruhnya merah | **Belum** |
| Menit dibulatkan | 47,7 dari 60 menit tampil "48 menit" tetapi "Belum", padahal batasnya 48 | **Belum** |

- **Perbaikan:** saat ada kelonggaran, jangan tampilkan persen polos. Tulis "Cukup santai. Panasnya diperhitungkan" atau "Cukup santai. Lonjakan pendek tidak dihitung". Untuk beberapa ride, tulis "Dari 2 ride hari itu". Menit yang ditoleransi belum disimpan, hanya tandanya, jadi jangan menjanjikan angkanya.
- Di contoh pertama, 41% muncul dua kali dengan arti berbeda: bagian yang santai di hasil, dan bagian Zona 3 di tabel. Angkanya benar, tetapi mudah tertukar.

### 8. "Momen" belum punya aturan, dan komentarnya menebak niat (Sedang)

- **Bukti:** "rentang yang paling menjelaskan hasilnya" belum bisa dikodekan. Untuk ride bebas malah tidak ada hasil yang dijelaskan. Kalimat "kamu langsung menurunkannya. Begitu cara menjaga hari santai" memuji niat, padahal detak bisa turun karena jalannya menurun.
- **Jebakan data:** bagian di atas zona (`aboveTarget`) dihitung sejak ride dimulai, termasuk berhenti. Grafik memakai menit bergerak saja. Bila dipakai langsung, tandanya bergeser setelah pengguna berhenti di warung.
- **Jebakan pembaca:** "Menit 22" juga menit bergerak, bukan jam di tangan.
- **Perbaikan:** untuk rilis pertama hanya sesi santai dengan satu ride dan rekaman baik. Tandai bagian terpanjang di atas zona, minimal 3 menit, dihitung dari data grafiknya. Kalimatnya fakta saja: "Paling lama di atas zona santai: menit 11 sampai 44." Tulis bahwa menitnya tanpa waktu berhenti. Batas 3 menit adalah usulan awal dan disimpan di `config_value`.

### 9. Ride yang jelek disebut jelek lima kali (Sedang)

- **Bukti:** "Belum" di hasil, "kelewat berat" di coach, "bagian terberatnya" di grafik, "beratnya baru datang" di saran lama, dan "paling lama di atas zona santai" di perbandingan. Pujiannya, "Kamu jujur bilang rasanya berat", bukan tentang gowesnya dan terdengar menggurui.
- **Akibat:** bertentangan dengan prinsip "tidak menghakimi".
- **Perbaikan:** sebut masalahnya sekali, di hasil. Coach langsung ke arti dan langkah berikutnya. Pujiannya fakta: "14 menit terakhir kamu kembali santai." Perbandingan hanya tampil terbuka bila hasilnya membaik; selain itu tetap di Detail.

### 10. Judul "Satu hal yang diperbaiki" tidak jujur untuk ride yang bagus (Sedang)

- **Bukti:** di contoh "Sesuai rencana", isinya persiapan ride hari Sabtu. Tidak ada yang diperbaiki.
- **Perbaikan:** tiga bagian tetap. Saat hasilnya sesuai, judul bagian ketiga menjadi **"Untuk ride berikutnya"**. Tetap tepat satu poin, jadi maksud BR-INS-07 terjaga, tetapi teks aturannya perlu disesuaikan.

### 11. "Sesuai rencana" terlalu yakin saat detaknya tidak ada (Sedang)

- **Bukti:** contoh "Tanpa detak" menulis besar "Sesuai rencana", lalu "Santai: Tidak dinilai". Aturannya memang begitu (BR-INS-06), tetapi separuh rencananya tidak diketahui.
- **Perbaikan:** label tersimpan tetap, judul di layar menjadi "Waktunya sesuai". Tanyakan rasa ride lebih dulu, karena hanya itu petunjuk santai atau tidaknya. Rasa itu diceritakan, tidak mengubah label.

### 12. Keadaan yang hilang dari brief (Sedang)

| Keadaan | Yang harus diputuskan |
|---|---|
| MTB atau gravel dengan sensor pergelangan | Label memakai **rasa ride**, bukan zona. Baris kedua harus "Rasanya", bukan "Santai: Tidak dinilai" |
| Batas zona belum diketahui | "Belum bisa dinilai, batas zonamu belum ada" |
| Rasa ride belum diisi | Lihat temuan 2 |
| Pengguna baru | Tanpa "kebiasaanmu" dan "saran terakhir". Jangan menyisakan judul kosong |
| Catatan beban berlebih dan tetap berangkat walau ada peringatan lelah | Sekarang tampil di kartu hasil, tetapi hilang dari rancangan. **Harus tetap terlihat tanpa dibuka** |
| Sesi berat yang gagal | Belum ada contohnya, padahal pilihan katanya paling mudah salah |

### 13. Layar tetap panjang dan mengulang angka (Sedang)

- **Bukti:** dengan Detail tertutup, tingginya 2.472 px di 375 px, sekitar tiga layar. Kotak saran berakhir di 772 px dari 812 px. Navigasi aplikasi yang tetap di bawah minimal 64 px dan tidak digambar di rancangan, jadi ujung sarannya tertutup.
- **Perbaikan:** masukkan "Angka ride" dan "Waktu di tiap zona" ke Detail. PRD § 8.4 memang menempatkan waktu per zona di sana. Hapus baris "Cukup", karena ikon centangnya sudah mengatakan itu, dan tulis batasnya hanya bila belum tercapai.

### 14. Temuan kecil

| Masalah | Perbaikan | Tingkat |
|---|---|---|
| Perbandingan memakai menit, jadi ride panjang selalu tampak lebih buruk | Pakai persen waktu, dan hanya ride yang rekamannya baik | Sedang |
| "Tanya coach" menerima fakta dan kesimpulan aturan, bukan tulisan yang tampil | Kirim pesan yang sedang tampil, supaya jawabannya tidak bertentangan. Bila isinya memakai data baru seperti tidur, sebut di `/privasi` | Sedang |
| Contoh "Sesuai" menyebut ride serupa 5 hari sebelumnya, yaitu 3 Desember. Daftarnya tidak memuat tanggal itu | Beda aturan pembandingnya. Pakai satu daftar sesi sejenis untuk keduanya | Rendah |
| "Santainya dapat **lagi**", padahal sesi terakhir di daftarnya 34 menit di atas zona | "Lagi" hanya bila sesi sejenis terakhir juga berhasil | Rendah |
| Di 320 px dengan teks 200%, rancangan melebar ke samping dan "Sebagian" terpotong | Uji ulang di aplikasi. Rancangan ini tidak membuktikan janji di brief | Rendah |

## Apakah keluhannya selesai?

| Keluhan | Rancangan apa adanya | Setelah perbaikan |
|---|---|---|
| Monoton | Sebagian. Lebih segar beberapa ride pertama, lalu berulang | Ya untuk sekitar 20 ride, bila sudut ceritanya bergilir. Setelah itu perlu tambahan kalimat |
| Tidak kenal aku | Sebagian. Jawabannya tersembunyi, dan contohnya salah saran | Ya, bila saran lama dan hasilnya masuk Kata coach |
| Terasa dari komputer | Nada contohnya jauh lebih baik | Nada saja tidak cukup. Satu saran yang salah alamat menghapus kesan itu |

Perkiraan di kolom terakhir adalah penilaian auditor, belum terbukti.

## Siapa yang menulis kalimatnya

**Rekomendasi: tulisan tangan, dipilih mesin aturan.** Hasil uji di riset mendukungnya: AI gratis mengarang bila diberi kebebasan, dan hanya menyalin bila diberi kalimat bagus. Gabungan keduanya menambah biaya dan pemeriksa tanpa menambah mutu.

| Pilihan | Untung | Risiko |
|---|---|---|
| **Tulisan tangan** | Langsung jadi, tidak mengarang, bisa diuji. Data ride teman klub tidak dikirim ke AI untuk ulasan, sedangkan syarat AI berbayar (NFR-PRV-01) belum terpenuhi | Berulang, dan aturan memilihnya bisa salah seperti temuan 1. Perlu ditambah berkala |
| AI gratis | Lebih bervariasi | Mengarang, perlu menunggu, dan jatahnya bisa habis |
| Gabungan | Pintu untuk model yang lebih baik nanti | Dua sumber kesalahan. Jangan dibangun sekarang |

Dua syarat teknis:

1. **Simpan pilihan mesin**, yaitu jenis saran, sudut cerita, dan kalimatnya. Sekarang fakta dihitung ulang setiap layar dibuka, jadi tanpa ini ulasan lama bisa berubah sendiri. Pilih ulang hanya bila label atau rasa ride berubah.
2. **Jenis saran belum disimpan sekarang.** "Saran terakhirku" kosong pada hari pertama rilis, dan itu wajar. Tidak semua saran juga bisa dinilai. "Mulai pelan" dan "cek sensor" bisa; "pindah gigi sebelum tanjakan" tidak, karena datanya tidak ada.

**Nama "Kata coach" boleh tetap**, asal jujur: coach adalah nama fitur PACEY, bukan orang. Tambahkan satu baris kecil: "Disusun otomatis dari data ride-mu." Jangan menulis perasaan seperti "aku bangga", jangan mengaku melihat hal yang tidak terekam, dan jangan menyebutnya ditulis AI. Halaman `/privasi` ikut dibetulkan karena masih menyebut AI menulis ulasan.

## Tiga pengguna (simulasi)

| | Pemula, masih berkeringat | Ride jelek, kurang semangat | Rutin, tiap ride |
|---|---|---|---|
| **Dibaca** | Hasil, kalimat pertama coach, kotak saran | Hasil dan kalimat pertama saja | Kotak saran, lalu grafik |
| **Dilewati** | Beban, zona, dampak program, seluruh Detail | Semua setelah "kelewat berat" | Baris hasil yang selalu sama, makan dan minum |
| **Membingungkan** | "Santai 41%": santai menurut siapa? "Beban 71" | Tidur, panas, atau tanjakan: yang mana sebabnya? | Persen hasil yang berbeda dari tabel zona |
| **Terasa menghakimi** | Hampir tidak ada | "Cuma tidur 5 jam", "jujur bilang", "paling lama di atas zona santai" | Saran yang sama padahal sudah dijalankan |
| **Yang dibutuhkan** | Satu saran, sekali baca | Satu langkah kecil dan alasan untuk berangkat lagi | Sesuatu yang berubah sejak ride lalu |

**Satu hal utamanya cukup jelas**, karena kotak sarannya menonjol. Yang bersaing dengannya adalah tombol "Tanya coach" yang lebih mencolok tepat di bawahnya. Di desktop susunannya rapi, tetapi rasa ride ada di posisi 1.257 px, lebih jauh lagi dari Kata coach.

## Apakah datanya benar-benar ada?

| Isi | Tersedia? | Catatan |
|---|---|---|
| Durasi, zona, batas | Ya | Jelaskan bedanya, temuan 7 |
| Momen | Bisa dihitung dari grafik per menit | Belum ada aturannya. Ride lama mungkin tanpa grafik |
| Saran terakhir dan hasilnya | **Belum** | Mulai disimpan sejak rilis |
| Kebiasaan, 3 sesi sejenis atau lebih | Ya, setelah cukup ride | Riwayat lama yang diimpor sebagian besar tanpa rincian detak |
| Tidur | Ya, bila jamnya mencatat | Bisa terlambat masuk untuk ride pagi. Kosong berarti tidak disebut |
| Panas dan tanjakan | Ya, bila terekam | Keduanya bisa kosong |
| Rasa ride | Hanya bila diisi | Temuan 2 |
| Sesi berikutnya | Ya | Bahan paling murah dan selalu baru |

## Yang sudah baik, pertahankan

- **Alasan di bawah hasil.** Dua baris menjawab "kenapa dinilai begini" lebih baik dari "58 dari 60 menit · 41% di zona target".
- **Kata coach naik** ke bawah hasil. Di urutan sekarang ia datang setelah grafik, angka, zona, dan rasa ride.
- **Bahasanya** pendek dan akrab. "Begitu susah ngobrol, turunkan" langsung bisa dilakukan.
- **Contoh tanpa detak jujur:** "Santai atau tidaknya belum bisa kulihat."
- **Tidak ada tanda bila tidak ada yang menonjol**, dan baris tanpa data tidak tampil.
- **Ikon selalu disertai teks**, tanpa merah untuk menghakimi, di terang maupun gelap.
- **Isi dobel di Detail dihapus.**

## Tiga tahap: nilai dibanding usaha

| Bagian | Nilai | Usaha | Saran |
|---|---|---|---|
| Pemilih isi, sekitar 60 kalimat, saran lama, sesi berikutnya | Sangat tinggi | Sedang | **Rilis 1** |
| Rasa ride naik, hasil dengan alasan, Kata coach naik | Tinggi | Kecil | **Rilis 1** |
| Tanda momen di grafik, sesi santai saja | Sedang | Sedang | Rilis 2 |
| Pertanyaan sekali tap (tahap 3) | Tinggi: sebabnya dari pengguna, bukan tebakan | Sedang | **Rilis 2, sebelum sepeda** |
| Sepeda dan bobotnya (tahap 2) | Rendah untuk keluhan ini | Besar: tabel, isian, pilihan per ride | **Tunda** |

**Kenapa bobot sepeda ditunda:** hitungan di riset sendiri menunjukkan selisih 6 kg hanya 0,2 menit per 10 km di jalan datar. Bobot tidak mengubah label, dan ride serupa sudah dipisah menurut jenis sepeda. Pertimbangkan lagi bila ada pengguna dengan dua sepeda sejenis yang memang ingin membandingkannya. Pemilik sudah menyetujui tahap ini, jadi menundanya perlu keputusannya.

**Pertanyaan sekali tap** hanya muncul saat sesi santai terlalu berat **dan** rasanya berat: "Yang bikin berat apa?" Tanjakan, panas, kurang tidur, ikut teman, atau tidak tahu. Paling banyak sekali per ride dan boleh dilewati.

## Usulan rilis pertama

Urutan layar HP: **hasil dan alasannya → rasa ride → Kata coach → grafik → sesi berikutnya → Detail**.

1. Mesin memilih satu sudut cerita dan satu saran, dengan aturan tidak mengulang dari temuan 1 dan 5, lalu menyimpannya.
2. Sekitar 60 kalimat, satu nada, dua bahasa, termasuk versi tanpa rasa ride.
3. Bahan: hasil, rasa ride, hasil sesi sejenis terakhir, saran terakhir, sesi berikutnya, panas, dan tanjakan. **Tanpa tidur dulu.**
4. Catatan keselamatan tetap terlihat di kartu hasil.
5. Angka ride, zona, serta makan dan minum di Detail.

**Tidak dibangun:** bobot sepeda, daftar "Yang ikut berpengaruh", penulis gabungan AI, momen untuk ride bebas dan sesi berat, serta komentar soal jam tidur.

**Diterima bila**, pada 30 ride karangan berurutan: tidak ada saran yang bertentangan dengan grafik atau baru saja berhasil, tidak ada kalimat sama dalam 8 ulasan, tidak ada sudut sama dua kali berturut-turut, dan tidak ada data kosong yang disebut.

## Uji murah sebelum membangun

**Baca sepuluh ulasan, tanpa kode, sekitar 20 menit per orang.** Pesertanya pemilik dan dua atau tiga teman klub.

1. Tulis 10 ulasan berurutan untuk satu pesepeda karangan: 5 santai berhasil, 2 terlalu berat, 1 terlalu singkat, 1 bebas, 1 tanpa detak.
2. Kirim satu per satu di chat, bersama gambar grafiknya. Jangan jelaskan cara kerjanya.
3. Setelah tiap ulasan, tanya: "Ride berikutnya kamu mau ngapain?" Setelah yang ke-10: "Mana yang terasa diulang? Mana yang terasa salah atau menyebalkan?"
4. **Lanjut** bila sarannya bisa diulang dengan kata sendiri di minimal 8 dari 10 ulasan, dan paling banyak 2 disebut berulang. **Berhenti dan tulis ulang** bila ada yang merasa dihakimi atau disalahkan tanpa dasar.

Angka batas itu usulan auditor. Pesertanya sedikit, jadi hasilnya untuk menemukan masalah, bukan membuktikan keberhasilan.

## Keputusan pemilik

1. **Penulis ulasan:** tulisan tangan yang dipilih mesin? Disarankan ya.
2. **Bobot sepeda** ditunda, pertanyaan sekali tap didahulukan? Disarankan ya.
3. **Nada:** ulasan memakai satu nada, pilihan nada hanya di obrolan? Disarankan ya.
4. **Judul:** "Untuk ride berikutnya" saat sesuai, dan "Waktunya sesuai" saat tanpa detak? Disarankan ya.

## Batas audit

- Yang dicoba adalah gambar rancangan. Aplikasi sekarang hanya dibaca kodenya, tidak dijalankan.
- Tidak diuji: HP sungguhan, pembaca layar, kontras, dan versi bahasa Inggris.
- Campuran ride di simulasi pengulangan adalah karangan. Campuran nyata akan menggeser angkanya.
- Data ride pemilik dan server produksi tidak dibuka.
