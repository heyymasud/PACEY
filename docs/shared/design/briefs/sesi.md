---
title: Brief layar — Sesi (`/sesi/[id]`), kartu Sebelum ride, geser dan ganti sesi
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

> 2026-12-24 (Tahap 8 Grafit): desktop dua kolom: cuaca, dial, dan rasa gowes di kiri; makan dan minum serta Ubah sesi di kanan.

# Brief: Sesi (`/sesi/[id]`) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S4-05 (FR-PRG-05, FR-FUE-02, UF-03), S4-06 (FR-PRG-06/07, AC-PRG-05, UF-06). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru.

## 1. Tugas & pengguna
- Subuh, 5 menit sebelum berangkat: "bawa apa, makan kapan, jaga HR berapa?"
- Berhenti di jalan, satu tangan, terik: melirik jadwal makan berikutnya. Jadwal harus terbaca dari jarak lengan.
- Malam: "besok lembur", lalu menggeser atau mengganti sesi.

## 2. Susunan sejak 2026-12-24 (gaya Grafit; menggantikan urutan di 2a, isi dan keadaannya tetap)
1. Tombol **Hari ini**, nama sesi + jam mulai–selesai (atau label "Selesai"), tanggal.
2. Usulan cuaca, lalu putusan "Hati-hati" atau "Jangan berangkat" bila ada.
3. **Dial sesi** yang sama dengan Hari ini, "2 × 10 menit sedang, detak 134–152", alasan sesi. "Cuaca aman" tampil di bawahnya. Peringatan cuaca yang punya usulan menyatu di kartu usulannya.
4. **Rasanya saat gowes**: tiap bagian sesi (blok inti, sisanya) dengan nama dan nomor zona serta rasa napas dan ngobrolnya, lalu detak target. Hari ini menampilkan rasa bagian terberat saja.
5. **Makan & minum**: target karbo, lalu garis waktu: sebelum berangkat → mulai gowes → minum sepanjang jalan → tiap berhenti makan ("Menit 30, sekitar km 9") → selesai. Garis waktunya tidak menulis jam berangkat, supaya tidak bertentangan dengan larangan cuaca.
6. **Bawa**: jumlah tiap item, **Ganti**, dan **Atur stok fueling**.
7. **Cuaca**. Naik ke atas nomor 4 bila jam mulai sudah lewat dan masih ada saran cuaca; tidak tampil bila sesinya selesai.
8. **Ubah sesi** atau kartu usulan.

## 2a. Susunan lama (sampai 2026-12-24)
1. Tautan **Hari ini** (kembali), judul = nama sesi, tanggal di bawahnya.
2. **Sesi**: durasi, detak target, blok inti, satu kalimat kenapa. Tampilan sama dengan Hari ini.
3. **Makan & minum saat ride**, bidang terbesar:
   - Target: "30 g karbo per jam · total 45 g".
   - Jadwal, satu baris per berhenti: **menit 30** · km 9 · "Pisang ambon, 2 buah sedang". Menit dan item memakai huruf data besar.
   - "Bawa": jumlah total tiap item + tombol kecil **Ganti** yang membuka item setara (selisih karbo ≤25%).
   - Minum: satu kalimat. Sesi <60 menit hanya berisi kalimat ini, tanpa target karbo (AC-FUE-04).
   - Tautan **Atur stok fueling**.
4. **Sebelum berangkat**: saran makan sesuai jam gowes (subuh: camilan ringan; siang/sore: makan 2–3 jam sebelumnya).
5. **Cuaca**: lihat [adaptif harian](adaptif-harian.md).
6. **Ubah sesi**: dua tombol, **Geser** dan **Ganti sesi**. Terbuka di tempat, bukan dialog.
   - Geser: daftar hari tersisa di minggu ini. Hari yang sudah berisi sesi bertukar tempat, dan ini tertulis di barisnya ("Kamis · tukar dengan Endurance santai"). Ditolak → alasan tepat di atas pilihan, pilihan tidak hilang.
   - Ganti: pilih alasan (Badan capek, Waktunya sempit, Ada yang nyeri) → kartu usulan.
7. **Kartu aksi** (usulan): "Tempo 60 menit → Pemulihan 40 menit", alasan, lalu **Setuju** (oranye, satu-satunya di layar) dan **Tolak**. Program baru berubah setelah Setuju.

Pintu masuk: tombol "Lihat rencana ride" di sesi hari ini dan setiap baris sesi di "Minggu ini" (termasuk yang akan datang).

## 3. State
| State | Perilaku |
|---|---|
| Memuat / gagal | Kerangka bidang bergaris / banner galat + "Coba lagi" |
| Sesi tidak ada atau milik orang lain | "Sesi tidak ditemukan" + kembali ke Hari ini |
| Hari istirahat | Tanpa makan & minum dan tanpa "Ganti"; tetap bisa jadi tujuan geser |
| Kecepatan belum diketahui (EC-FUE-02) | Jadwal hanya menit; tidak ada kolom km kosong |
| Stok kosong (EC-FUE-01) | Memakai daftar bawaan + "Ini contoh. Isi stokmu supaya sesuai." |
| Tidak ada item yang lolos pantangan | Target tetap tampil + "Belum ada item yang cocok dengan alergi atau pantanganmu" + tautan ke stok. Tidak pernah menampilkan item yang diragukan |
| Kondisi medis (BR-FUE-06) | Tanpa angka karbo: saran umum + rujukan dokter/ahli gizi |
| Sesi selesai atau lewat | Tanpa "Ubah sesi" |
| Alasan "Ada yang nyeri" | Usulan istirahat + "Nyeri tidak membaik? Periksa ke dokter" |
| Usulan kedaluwarsa atau tidak valid lagi | Dijelaskan, program tidak berubah, bisa minta usulan baru |

## 4. Batasan
- Angka hanya dari mesin aturan. Hasil geser/ganti diumumkan `role="status"`; fokus pindah ke judul setelah program berubah.
- Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse.
- Slice: `_pages/session` (kartu, geser, ganti; hanya dipakai halaman ini), `entities/training-day`, `entities/fuel-item`.
- Usulan pengganti dari AI, divalidasi mesin aturan; nyeri dan AI yang gagal memakai mesin aturan (S7-03).
