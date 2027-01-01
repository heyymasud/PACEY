---
title: Brief layar — Insight dengan alasan penilaian
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-29; kalimatnya dinilai pemilik setelah rilis
---

# Brief: Insight dengan alasan penilaian (`/insight/[id]`)

Rancangan: [ulasan-sepuluh.html](../mockups/ulasan-sepuluh.html), sepuluh ulasan berurutan dengan data karangan. Versi pertama yang diaudit: [insight-alasan.html](../mockups/insight-alasan.html). Dasar perubahannya: [audit](../audits/ulasan-ride.md). Melengkapi [brief Insight](insight.md); yang tidak disebut di sini tetap.

## Keputusan pemilik 2026-12-29
1. Ulasan ditulis tangan dan dipilih mesin aturan. AI hanya di "Tanya coach soal ride ini".
2. Ketiga tahap dirilis sekaligus, termasuk data sepeda dan pertanyaan sekali tap ("selesaikan tahap 1, 2 dan 3 baru rilis").
3. Ulasan memakai satu nada, dalam dua bahasa. Pilihan nada hanya di obrolan (FR-CHT-08 disesuaikan).
4. Judul bagian ketiga "Untuk ride berikutnya" saat sesuai atau ride bebas (BR-INS-07 disesuaikan). Tanpa detak, judul hasilnya "Waktunya sesuai"; label tersimpan tidak berubah.
5. Tidur boleh disebut hanya bila rasa ride diisi berat, dan dengan kata "bisa".

## Urutan di HP
1. **Hasil dan alasannya.** Satu baris per syarat; batasnya ditulis hanya bila belum tercapai. Catatan keselamatan tetap di sini, tanpa perlu dibuka.
2. **Rasanya bagaimana?** Setelah diisi menjadi satu baris: "Rasanya: Berat · Ubah".
3. **Kata coach**, dengan keterangan "Disusun otomatis dari data ride-mu". Tiga bagian. "Tanya coach" menjadi tombol biasa supaya tidak mengalahkan sarannya.
4. **Angka ride**: jarak, waktu, kecepatan, lalu beban dengan artinya di sampingnya. 5. **Detak jantung**, satu kartu: grafik dan keterbatasannya, detak rata-rata dan tertinggi, 6. **Waktu di tiap zona** beserta rasanya di badan (susunan 4–6 disetujui pemilik 2027-01-01; zona menjelaskan warna grafiknya, jadi sekartu). 7. **Sesi berikutnya**, dengan perubahan program bila ada.
8. **Detail**, tertutup dan boleh panjang (permintaan pemilik 2026-12-29):
   - Kenapa hasilnya begini: batas tiap syarat dan selisihnya
   - Jalannya ride-mu: empat bagian ride, detak rata-rata, dan menit di atas zona santai
   - Saran sebelumnya: Berhasil, Belum berhasil, Masih menunggu, atau Belum bisa dilihat
   - Dibanding kebiasaanmu: waktu, tanjakan, dan persen santai; minimal 3 ride terjadwal
   - Kondisi saat ride: suhu terasa, tanjakan, jam mulai, dan tidur, sebagai fakta
   - Minggu ini: jumlah ride, menit, dan sesi yang sudah dijalani
   - Makan dan minum

Desktop: 2 dan 3 di kiri; 4 sampai 7 di kanan; Detail selebar layar dengan dua kolom.

Berbeda dari audit atas permintaan pemilik: angka ride dan zona tetap di luar Detail, dan kondisi ride tetap ditampilkan. Lama tidur ditulis sebagai fakta; kaitannya dengan rasa berat hanya bila rasa ride diisi berat.

## Aturan memilih isi
- Saran cocok dengan bagian ride yang bermasalah, dan bukan saran yang baru berhasil dijalankan.
- Sudut cerita tidak sama dua ulasan berturut-turut; kalimat tidak sama dalam delapan ulasan terakhir. Keselamatan dikecualikan.
- Sudut cerita: saran lama, kebiasaan, bagian ride, rasa dibanding detak, rute dan cuaca, sesi berikutnya, rutinitas.
- Panjang Kata coach (permintaan pemilik 2026-12-29): penilaian 3–4 kalimat (apa yang terjadi, bukti atau pembandingnya, artinya), yang bagus 2 kalimat, saran 3 kalimat (apa, caranya, alasannya atau cadangannya). Bila datanya sedikit, lebih pendek; jangan diisi tebakan.
- Bagian yang lebih panjang dirangkai dari beberapa kalimat, jadi jumlah kalimat yang ditulis lebih dari perkiraan 60 di audit. Dihitung ulang saat menulis.
- Sebab yang tidak terekam ditulis dengan "kalau", bukan sebagai fakta.
- Masalah disebut sekali. Pujian berupa fakta dari ride, bukan memuji niat atau kejujuran.
- Tiap situasi punya versi tanpa rasa ride. Data kosong tidak disebut.
- Pilihan mesin (sudut, jenis saran, kalimat) disimpan; dipilih ulang hanya bila label atau rasa ride berubah.
- Panas boleh dikaitkan dengan detak; tanjakan ditulis sebagai fakta rute dan "bisa".

## Sepeda dan pertanyaan sekali tap
- Satu baris sepeda di bawah kartu Detak jantung: terpilih otomatis, diketuk untuk mengganti. Belum punya sepeda: tautan ke Pengaturan.
- "Yang bikin berat apa?" muncul di bawah rasa ride hanya bila terasa berat di sesi santai atau ride bebas; boleh dilewati. Setelah dijawab: "Rasanya: Berat · Tanjakan".

## Tanda di grafik
Bagian terpanjang di atas zona santai, minimal 3 menit (usulan awal, di `config_value`), dihitung dari data grafiknya. Hanya sesi santai dengan satu ride dan rekaman baik. Kalimatnya fakta saja.

## Keadaan
| Keadaan | Perilaku |
|---|---|
| Lonjakan atau panas ditoleransi | Tanpa persen: "Cukup santai. Panasnya diperhitungkan" |
| Beberapa ride sehari | "Dari 2 ride hari itu" |
| Durasi hampir cukup | Pembulatan tidak boleh tampak sudah mencapai batas |
| MTB atau gravel dengan sensor pergelangan | Baris kedua "Rasanya", bukan "Santai" |
| Batas zona belum diketahui | "Belum bisa dinilai, batas zonamu belum ada" |
| Tanpa detak | "Santai: Belum bisa dinilai"; tanpa grafik dan zona |
| Detak rusak | Sama untuk penilaian; grafik bercelah tetap tampil |
| Sesi berat | Baris kedua "Blok berat" |
| Ride bebas | Tanpa kartu hasil |
| Harinya belum lewat | "30 dari 60 menit sejauh ini", tanpa baris alasan |
| Pengguna baru | Tanpa kebiasaan dan saran lama; tidak ada judul kosong |

## Belum digambar
Catatan keselamatan, sesi berat, MTB, beberapa ride sehari, ride yang diubah programnya, dan navigasi bawah. Diuji di aplikasi, termasuk 320 px dengan teks 200%.
