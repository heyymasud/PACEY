---
title: Brief layar — Peringatan keselamatan, cuaca, check-in sakit, dan mode jeda (Hari ini, Sesi, Pengaturan)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-23
---

# Brief: Adaptif harian (Sprint 6) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S6-02 (FR-WEA-01/02/05), S6-03 (FR-SAF-01/02/07, FR-WEA-03, NFR-ACC-02), S6-05 (FR-PRG-09), S6-06 (BR-SAF-05). Mode: **Operate**. Visual: DESIGN.md "Layar Data Bike Computer", tanpa arah baru. Melengkapi brief [Hari ini](hari-ini.md), [Sesi](sesi.md), dan [Pengaturan](pengaturan.md).

## 1. Tugas & pengguna
- Subuh, di HP: "kenapa sesiku berubah, dan boleh tidak aku tetap jalan?" Terjawab di satu bidang, tanpa menggulir.
- Malam: "besok hujan petir, lalu bagaimana?" Satu usulan, dua tombol.
- Sakit atau cedera: menghentikan program tanpa rasa bersalah, lalu mulai lagi dengan ringan.

## 2. Hari ini
Urutan: banner → kartu usulan cuaca (bila ada) → sesi → check-in → kondisi tubuh → cuaca → sisanya tetap.

1. **Banner keselamatan** (paling banyak dua banner; kunci/bendera merah → keselamatan → jeda → koneksi). Level = ikon + kata + tebal garis, tanpa warna sendiri.
   - **Perhatian**: tanda yang terbaca, dalam kalimat ("Detak istirahatmu lebih tinggi dari biasanya, beberapa hari berturut."), lalu perubahannya ("Tempo 60 menit menjadi Endurance santai 60 menit.").
   - **Istirahat**: sama, sesi menjadi istirahat. Bila berlangsung lebih dari 7 hari: "Sudah lebih dari seminggu. Periksa ke dokter."
   - Tombol netral **"Tetap jalankan sesi asli"** di keduanya. Setelah ditekan: "Kamu memilih sesi asli. Berhenti kalau badan terasa makin berat." Bendera merah tidak punya tombol ini.
2. **Kartu usulan cuaca**, untuk sesi hari ini atau besok: judul = masalahnya ("Petir di jam gowes besok"), "Kam 05.30 → Kam 15.30", satu kalimat alasan, **Setuju** (oranye, satu-satunya di layar) dan **"Tetap sesuai rencana"**. Selalu satu usulan, urutannya: jam lain → hari kosong lain → istirahat.
3. **Check-in "Sakit"** membuka satu pertanyaan di tempat: "Demam, nyeri badan, atau batuk dada" / "Pilek saja". Tidak dijawab = dianggap yang pertama.
4. **Kondisi tubuh**: Tidur · Detak istirahat · Kesegaran. Bila ada tanda yang belum bisa dicek: "Tanda lelah belum bisa dicek lengkap: data detak istirahat dan tidur belum cukup." Data kosong tidak pernah ditulis aman.
5. **Cuaca jam gowes**: "05.30" · suhu besar · terasa · keterangan (Hujan ringan) · angin · kualitas udara berlabel "perkiraan". Satu tips bila perlu (hujan ringan, panas). Kaki: "Sumber: BMKG" dan "Kualitas udara: CAMS lewat Open-Meteo", keduanya tautan.
6. **Dijeda**: banner "Program dijeda sejak Sel, 23 Des" + **"Lanjutkan program"**. Isinya: "Tidak ada sesi sampai kamu melanjutkan. Minggu pertama setelah itu dibuat lebih ringan." Bidang sesi tidak tampil

## 3. Sesi
- "Cuaca" memakai bidang yang sama untuk jam gowes di tanggal sesi itu. Kartu usulan cuaca juga tampil di sini.
- Sesi yang jamnya dipindah menampilkan jam barunya.

## 4. Pengaturan
- Baris baru **"Jeda program"** setelah Jadwal. Ringkasan: "Program berjalan" atau "Dijeda sejak Sel, 23 Des".
- Dibuka: pilih alasan (Sakit, Cedera, Alasan lain), penjelasan "Semua sesi mulai hari ini dibatalkan. Saat kamu lanjut, minggu pertama dibuat lebih ringan.", tombol **"Jeda program"**. Saat dijeda, isinya tombol **"Lanjutkan program"**.

## 5. State
| State | Perilaku |
|---|---|
| Cuaca gagal atau sesi di luar jangkauan prakiraan (±3 hari) | "Cuaca tidak tersedia". Bagian lain tetap tampil, tanpa usulan |
| AQI gagal, BMKG jalan | Baris kualitas udara: "belum tersedia" |
| Kelurahan belum diisi | "Kelurahanmu belum diisi. Isi di Pengaturan" |
| Usulan sudah tidak berlaku | Dijelaskan, program tidak berubah |
| Sesi hari itu sudah dijalani | Tidak ada perubahan lagi hari itu |
| Program terkunci atau dijeda | Tanpa usulan cuaca dan tanpa penyesuaian |
| Baru dilanjutkan | "Programmu sedang disusun" seperti biasa |

## 6. Notifikasi (keputusan pemilik 2026-12-23)
- **Pagi**, satu pesan gabungan: perubahan atau peringatan dulu, lalu sesi, lalu cuaca. Hari istirahat tanpa perubahan: tidak dikirim.
- **Malam 19.30**, setiap kali besok ada sesi, juga bila cuacanya aman. Prakiraan tidak ada atau kelurahan belum diisi: tidak dikirim.
- **Tidak aktif**: menunggu hari tanpa pesan pagi. Isi pesan tanpa angka kesehatan.

## 7. Batasan
- Kalimat peringatan dan usulan dari mesin aturan, tidak pernah dari AI.
- Target ≥44 px, 320 px, teks 200%, terang & gelap, pointer dan hover untuk mouse. Hasil tombol diumumkan `role="status"`; fokus tidak hilang saat tombolnya menghilang.
- Slice: `entities/weather` dan `features/decide-card` (kartu yang sama dengan usulan ganti sesi) (Hari ini + Sesi), `features/pause-program` (Hari ini + Pengaturan). Banner keselamatan tetap di `_pages/today`.
