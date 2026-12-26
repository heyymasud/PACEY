---
title: Brief layar — Progres dan rapor bulanan (`/progres`, `/rapor/[bulan]`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Progres (R1-C) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Task: R1-14 sampai R1-17 (FR-GAM-01…06, UF-14). Mode: **Read**. Visual: DESIGN.md (Grafit), tanpa arah baru. Tambahannya hanya gambar avatar dan lima token warnanya (kulit, bayangan kulit, rambut, lensa, emas).

## 1. Tugas & pengguna
Setelah ride atau malam hari: "sudah sejauh apa aku, dan apa berikutnya?" Avatar memberi semangat; bukti progres memberi angka asli. Tidak ada papan peringkat, koin, atau hukuman.

## 2. Progres (`/progres`)
1. Tautan **Hari ini** (kembali), judul "Progresmu".
2. **Avatar** besar, "Tier 2: Rutin", batang XP, "3.160 XP lagi ke tier 3, Tekun". Tier 6: "Tier tertinggi", tanpa batang.
3. **Misi minggu ini**: tiga baris. Tiap baris ikon status + kalimat + hitungan ("2 dari 3") + "+75 XP". Selesai = centang dan kata "Selesai".
4. **Bukti progres**: 4 minggu terakhir, isi seperti § 3, dan tautan ke rapor bulan lalu.
5. **Lencana**: yang sudah didapat (dengan tanggal) lebih dulu, lalu yang belum beserta caranya.
6. Lipatan **Cara XP dihitung** (tabel BR-GAM-01) dan **Ubah avatar** (pria/wanita).

**Naik tier.** Saat pertama dibuka setelah naik, bagian atas menjadi "Naik ke tier 3!" dengan avatar baru yang membesar sekali (0,9 detik; diam bila gerak dikurangi), lalu bukti progres langsung di bawahnya. Kunjungan berikutnya kembali biasa.

**Lama tidak gowes** (≥14 hari) dan kebugaran turun: "Kebugaranmu turun dari 42 ke 31 selama jeda. Itu wajar dan bisa naik lagi pelan-pelan. Tier-mu tetap." (AC-GAM-03)

## 3. Rapor bulanan (`/rapor/2026-12`)
Dari notifikasi tanggal 1 pukul 08.00. Judul "Rapor bulan", di bawahnya "Desember 2026".
1. "12 ride" sebagai tulisan terbesar, "318 km, 14 jam. Terjauh 52 km."
2. **Yang berubah**: kebugaran, HR istirahat, berat badan (hanya bila targetnya turun berat), "kecepatan di detak yang sama" berlabel **Perkiraan** dengan penjelasan angin dan medan. Masing-masing "dari → ke" dan artinya.
3. "Minggu konsisten: 3 dari 4", XP dan lencana bulan itu.
Ukuran yang datanya kurang dari 4 minggu tidak ditampilkan sebagai klaim; satu kalimat menyebut mana yang belum cukup (BR-GAM-08). Kalimatnya template, tanpa AI.

## 4. Pintu masuk
- **Hari ini**: satu kartu ringkas di bawah sesi dan kondisi tubuh: avatar kecil, "Tier 2: Rutin", batang XP, "1 dari 3 misi selesai". Seluruh kartu membuka `/progres`. Tidak ada tombol navigasi kelima.
- **Onboarding, layar Hasil**: avatar tier 1 dan "Mulai dari sini. Avatarmu naik tier seiring kamu konsisten."
- **Notifikasi**: naik tier dan rapor bulanan saja. Lencana, misi, dan XP harian tidak mengirim notifikasi.

## 5. Isi misi dan lencana
- **Misi program 1**: "Selesaikan 3 sesi minggu ini" (satu lebih sedikit dari rencana, supaya satu halangan tidak menggagalkannya). Bila rencananya hanya satu sesi: "Jalani hari istirahatmu tanpa ride berat".
- **Misi program 2**: "Selesaikan ride terpanjang minggu ini, 90 menit".
- **Misi bonus**, bergilir tiap minggu: check-in pagi 5 hari; isi rasa ride setelah setiap sesi; tempuh N km dalam satu ride. N dihitung dari durasi ride terpanjang yang sudah direncanakan dan kecepatan biasanya, jadi tidak pernah menuntut lebih dari program (BR-GAM-07).
- Sesi yang diringankan atau dibatalkan karena keselamatan mengurangi target misi, bukan menggagalkannya. Target yang habis: "Dilewati, tidak dihitung gagal".
- **Lencana**: sesi pertama; 50 km dalam satu ride; tanjakan pertama (naik ≥300 m dalam satu ride); 4 minggu konsisten; 12 minggu konsisten; total 1.000 km. Lencana event menyusul di R1-D. "Minggu konsisten" = ≥70% sesi minggu itu dijalani; minggu tanpa sesi (jeda, sakit) dilewati tanpa memutus hitungan.

## 6. State
Memuat: kerangka kartu. Gagal: banner galat + "Coba lagi". Belum ada program: avatar tier 1, "XP mulai dihitung dari program pertamamu". Belum terhubung: "XP sesi dihitung setelah intervals.icu terhubung" + tautan. Terkunci atau dijeda: misi diganti "Misi berhenti dulu selama program berhenti". Rapor bulan yang belum ada isinya: "Belum ada rapor untuk bulan itu".

## 7. Batasan
Target ≥44 px, 320 px, teks 200%, terang dan gelap, pointer dan hover. Status selalu ikon + teks. Avatar punya teks alternatif. Kedua bahasa dicek. Slice: `_pages/progress` (termasuk rapor bulanan), `entities/progress`.

## Lampiran. Angka tier (T3, `gam.tier_xp`)

| Tier | Nama | XP | Perkiraan minggu, konsisten |
|---|---|---|---|
| 1 | Pemula | 0 | – |
| 2 | Rutin | 1.300 | 2 |
| 3 | Tekun | 5.000 | 7 |
| 4 | Tangguh | 12.000 | 17 |
| 5 | Andalan | 22.000 | 31 |
| 6 | Atlet | 36.000 | 51 |

Dasar: BR-GAM-01 dan BR-GAM-05, untuk rencana 4 sesi seminggu. Penilaian kami, bukan angka penelitian.
- **Minggu sempurna**: 4 sesi Sesuai 400 + 3 istirahat 90 + 7 check-in 70 + minggu penuh 150 + 3 misi 225 = 935 XP.
- **Minggu cukup** (3 dari 4 sesi, target G1 ≥70%): 2 Sesuai + 1 Sebagian 260 + istirahat 90 + 4 check-in 40 + 2 misi 150 = 540 XP.
- Tengahnya ±700 XP per minggu: tier 2 ±2 minggu, tier 6 ±51 minggu. Rentang 540–935 XP: tier 6 dalam ±9 sampai 15 bulan.
- Riwayat R0 tidak punya misi, jadi XP hitung mundurnya lebih kecil. Ditinjau di UJ-04.
