---
title: Brief layar — Event, kesiapan, rencana hari H, dan setelah event (`/event`, `/event/[id]`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Event (R1-D) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: R1-18 sampai R1-21 (FR-EVT-01…08, UF-12). Mode: **Operate** (tambah event) dan **Read** (rencana hari H). Visual: DESIGN.md (Grafit), tanpa arah atau komponen baru.

## 1. Tugas & pengguna
"Aku daftar gran fondo. Sanggup nggak, dan apa yang harus kulakukan sampai hari itu?" Tiga saat pakai: saat mendaftar (malam, santai), tiga hari terakhir (menyiapkan barang dan makan), dan di jalan (melirik kapan makan dan seberapa pelan).

## 2. Daftar event (`/event`)
1. Tautan **Hari ini** (kembali), judul "Event".
2. Event mendatang, terdekat dulu: nama, tanggal, "23 hari lagi", jarak, dan label **Event utama** atau **Event latihan**. Seluruh baris membuka event itu.
3. **Tambah event** (tombol utama) membuka formulir di tempat.
4. Lipatan **Event yang sudah lewat**.

**Formulir:** nama; tanggal; jenis (gran fondo, fun ride, lomba road, MTB, touring); jarak (km); elevasi (m, boleh kosong); file GPX (boleh kosong); km water station (boleh kosong, contoh "25, 60"); pilihan **Event utama** dengan keterangan "Program menyiapkanmu untuk satu event utama. Event lain dihitung sebagai latihan berat."
- Memilih GPX langsung mengisi jarak, elevasi, dan water station yang ditemukan; semuanya tetap bisa diubah. File dan koordinatnya tidak disimpan.
- Bila sudah ada event utama: "Menggantikan Gran Fondo Bandung sebagai event utama."

## 3. Satu event (`/event/[id]`)
Isinya berubah menurut waktu; bagian teratas selalu yang paling dibutuhkan saat itu.

**Jauh hari (lebih dari 3 hari):**
1. Nama, tanggal, "23 hari lagi", jarak dan elevasi, perkiraan lama.
2. **Cek kesiapan**, salah satu:
   - **Cukup waktu**: "Kebugaranmu 31. Untuk event ini kira-kira perlu 36, dan itu tercapai dengan kenaikan yang aman."
   - **Waktunya terlalu singkat** (kartu peringatan): alasan yang sama dengan angkanya, lalu tiga pilihan: **Pilih jarak lebih pendek** ("sekitar 65 km masih realistis"), **Cari tanggal lebih jauh** ("paling cepat 14 Maret"), **Lanjut, targetnya finish dengan aman**. Dua pilihan pertama membuka formulir dengan angkanya terisi. Di bawahnya: "Apa pun pilihanmu, latihannya tetap naik bertahap."
   - **Belum bisa dinilai**: data kebugaran belum ada; tidak menebak.
3. **Jalan menuju event**: garis waktu pendek (latihan, puncak, taper, hari H, pemulihan) dengan tanggalnya. Hanya event utama. Event latihan: "Dua hari sebelumnya dibuat ringan."
4. Profil tanjakan bila ada GPX: gambar garis elevasi, dan daftar tanjakan ("km 32–36, naik 210 m, rata-rata 5%").
5. "Rencana hari H muncul 3 hari sebelum event."
6. **Ubah event** dan **Batalkan event** (dengan konfirmasi).

**H-3 sampai hari H: Rencana hari H** di bagian teratas:
1. **Seberapa cepat**: tiga bagian rute dengan km, zona, dan rentang detak. Bagian awal selalu paling pelan. Mode "finish dengan aman": semuanya Zona 2.
2. **Makan dan minum di jalan**: garis waktu per km yang sama dengan kartu Sebelum ride, water station ikut di garis yang sama.
3. **Sehari sebelumnya** dan **Pagi hari H**: carb loading menurut level, lalu makan pagi. Kondisi medis: tanpa angka, rujukan ke dokter.
4. **Cuaca** (susunannya sama dengan Hari ini): prakiraan BMKG untuk jam mulai biasa; di luar jangkauan: "Prakiraan belum tersedia".
5. **Barang bawaan**: daftar centang; centangnya hanya di layar itu, tidak disimpan.
Peringatan tubuh hari itu (kuning, oranye, merah) selalu di atas semuanya. Program terkunci: rencana tidak ditampilkan, hanya alasannya.

**Setelah event:**
- Ride-nya masuk: "Selesai 101 km dalam 5 jam 10 menit", dibanding perkiraan; satu kalimat tentang pacing dari menit di zona tinggi; tautan ke ulasan ride; lalu "Minggu ini minggu pemulihan" (event utama).
- Belum ada ride: "Belum ada ride di tanggal itu", tanpa menghakimi.

## 4. Pintu masuk
- **Hari ini**: kartu ringkas di bawah sesi bila ada event dalam 60 hari atau event utama: nama, "23 hari lagi". Dari H-3: "Rencana hari H siap". Di hari H, bagian sesi menjadi "Hari ini: Gran Fondo Bandung" dengan tombol **Lihat rencana hari H**.
- **Pengaturan → Latihan → Event**, dan Coach: "aku ikut gran fondo 100 km tanggal 14 Maret" → kartu usulan. Tanpa tombol navigasi kelima.
- **Target "Persiapan event"** ikut muncul di pilihan target (FR-ONB-07).

## 5. Perilaku program
- Hari event tidak berisi sesi. Dua hari sebelumnya dan sehari setelahnya ringan, tanpa sesi berat, dan sesi lain tidak bisa digeser ke hari event.
- Event utama: puncak, lalu taper, lalu minggu setelahnya pemulihan. Program disusun ulang hanya bila eventnya menyentuh minggu ini.
- Taper memakai beban minggu sebagai ukuran volume. Jumlah sesi dipertahankan selama durasi terpendeknya masih muat.
- XP: ride event dihitung sebagai ride bebas (20 XP) ditambah lencana **Event selesai** (50 XP, sekali).

## 6. State & batasan
Memuat: kerangka kartu. Kosong: "Belum ada event" dan formulir. Gagal: banner galat + "Coba lagi". Event orang lain atau tidak ada: "Event itu tidak ada". GPX rusak: pesan di bawah isian, isian lain tidak hilang. Target ≥44 px, 320 px, teks 200%, terang dan gelap, pointer dan hover, kedua bahasa. Gambar profil punya teks yang setara. Slice: `_pages/event`.

## Lampiran. Angka sementara (T3, ditinjau di UJ-04)

| Kunci | Nilai | Dasar |
|---|---|---|
| `evt.taper_days_by_ctl` | CTL <40: 7 hari; 40–59: 10; ≥60: 14 | Rentang 7–14 hari dari BR-EVT-03. Dua minggu paling efektif pada atlet terlatih ([Bosquet 2007](https://pubmed.ncbi.nlm.nih.gov/17762369/)). Batas 40 dan 60: penilaian kami. CTL tidak diketahui = 7 hari |
| `evt.taper_volume_cut` | 0,41 | Batas atas beban minggu taper = 59% beban sebelum taper. Rencana mengisi 80–100% batas itu, jadi turunnya 41–53%, di dalam 41–60% ([Bosquet 2007](https://pubmed.ncbi.nlm.nih.gov/17762369/), [Wang 2023](https://pubmed.ncbi.nlm.nih.gov/37163550/)) |
| `evt.peak_weeks` | 2 | Penilaian kami: lama satu blok puncak yang tidak melompati lebih dari satu minggu pemulihan |
| `evt.weekly_load_ratio` | 1,0 | Penilaian kami: siap bila beban seminggu setara beban eventnya. 100 km bagi pemula ±250, jadi CTL ±36 |
| `evt.pace` | road 20 km/jam, MTB 12 km/jam; tanjakan menambah 1 jam per 600 m | Penilaian kami, dipakai hanya bila kecepatan biasanya belum ada. Tambahan tanjakan selalu dipakai |
| `evt.mini_taper` | 2 hari, maksimal 45 menit | BR-EVT-02 (1–2 hari); 45 menit = sesi Endurance terpendek |
| `evt.pacing_share` | 0,2 | Penilaian kami: seperlima awal paling pelan, seperlima akhir boleh lebih kuat |
| `evt.carb_load` | Standar: +2 porsi karbo di H-1, event >120 menit. Terlatih: 10–12 g/kg per hari selama 36–48 jam, event >90 menit | BR-EVT-06. Terlatih: pedoman 2016 yang dikutip [GSSI](https://www.gssiweb.org/sports-science-exchange/article/dietary-carbohydrate-and-the-endurance-athlete-contemporary-perspectives/1000). Standar: penilaian kami |
| `gam.badge.event_ratio` | 0,9 | Penilaian kami: jarak ride ≥90% jarak event = selesai |
