---
title: Brief layar — Kebijakan privasi (`/privasi`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-22
---

> 2026-12-24 (Sprint 7): halaman memuat data obrolan coach sesuai keputusan pemilik "Lengkap sesuai arsitektur" (PRD 1.11). Daftarnya harus sama dengan `server/chat/context.ts` dan `server/ai/replacement.ts`.

> 2026-12-24 (Tahap 7 Grafit): ringkasan menjadi lima baris dan ada daftar isi yang bisa dibuka; isi kebijakannya tidak berubah.

# Brief: Kebijakan privasi (`/privasi`) — PACEY

Task: S0-02 (syarat form OAuth intervals.icu), memajukan sebagian R1-03. Mode: **Read**. Visual: DESIGN.md yang ada, tanpa arah baru.

## 1. Tujuan & pembaca
- **Peninjau intervals.icu:** memastikan app menjelaskan data apa yang diminta, untuk apa, dibagikan ke siapa, dan disimpan berapa lama.
- **Pengguna** (sekarang pemilik, nanti teman undangan): tahu dalam 1 menit apa yang terjadi pada data kesehatannya dan cara menghapusnya.

## 2. Lingkup
- Termasuk: satu halaman statis tanpa login, tautan "Kebijakan privasi" di `/masuk`, `ROUTES.privacy`, slice `_pages/privacy`.
- **Tidak** termasuk (tetap di R1-03/R1-08): layar persetujuan, tabel `privacy_consent`, tombol hapus akun, syarat penggunaan.
- Aturan isi: hanya menyebut yang **benar-benar berjalan di kode**. Fitur yang belum ada ditulis sebagai rencana, dan halaman diperbarui sebelum fitur itu aktif.

## 3. Dasar
| Sumber | Yang harus ada di halaman |
|---|---|
| API Terms intervals.icu (berlaku 2026-12-31) § 5.2, 5.3 | Identitas pengelola, kategori data, tujuan, pihak penerima, retensi, kanal kontak; bahasa sederhana |
| § 6.4 | Kebijakan retensi sendiri, dan dipatuhi |
| § 10.4 | Pemrosesan AI eksternal & transfer data; bukan layanan medis atau pemantauan darurat |
| § 11.1 | Menyebut integrasi secara akurat, tanpa kesan didukung intervals.icu |
| NFR-PRV-01, BR-ADM-02, BR-ADM-03 | AI eksternal, transfer lintas negara, data terpisah per pengguna, hapus ≤30 hari |

§ 16–18 dan Lampiran 1 API Terms belum terbaca utuh. Halaman ini bukan nasihat hukum; konsultasi hukum tetap dijadwalkan sebelum R2 (PRD).

## 4. Isi (draf teks)

**Kebijakan privasi** · Berlaku sejak {tanggal terbit}

**Ringkasnya** (panel di atas)
- PACEY membaca data latihan dan kesehatanmu dari intervals.icu untuk menyusun saran bersepeda.
- Datamu tidak dijual, tidak dipakai untuk iklan, dan tidak terlihat oleh pengguna lain.
- Kamu bisa meminta salinan atau penghapusan datamu kapan saja.

**1. Siapa pengelolanya**
PACEY adalah aplikasi pelatih sepeda yang dikelola {nama pengelola}. Akun hanya dibuat oleh pengelola; tidak ada pendaftaran umum. Hubungi kami di {kontak}.

**2. Data yang kami simpan**
- *Akun:* nama, email, kata sandi dalam bentuk hash, serta alamat IP dan jenis browser tiap sesi login.
- *Aktivitas:* jenis, waktu mulai, durasi, jarak, elevasi, kecepatan rata-rata, beban latihan, sumber, dan nama perangkat.
- *Detak jantung:* waktu per zona dan penanda kualitas rekaman. Rekaman detik per detik dibaca untuk menghitung ringkasan ini, lalu dibuang.
- *Kesehatan harian:* tidur, detak jantung istirahat, berat badan, kebugaran, dan kelelahan.
- *Pengaturan:* batas zona dan detak jantung maksimum.
- *Koneksi:* ID intervals.icu, dan token akses yang disimpan terenkripsi.

- *Catatan teknis server:* alamat IP dan halaman yang diminta (ditambahkan saat dibangun: log nginx).

Kami tidak meminta atau menyimpan jalur GPS.

**3. Untuk apa**
Menampilkan kondisi tubuhmu, menilai latihan, dan menyusun saran sesi. Zona di intervals.icu hanya diubah setelah kamu menyetujuinya. Kami sendiri tidak memakai data untuk melatih model AI; penyedia AI mungkin melakukannya.

**4. Pihak lain**
- *intervals.icu:* sumber data, terhubung hanya atas izinmu.
- *Penyedia server:* aplikasi dan database berjalan di server sewaan Hostinger di {lokasi server}.
- *AI* (diperbarui S3-01): Groq, OpenRouter, dan Google Gemini (Amerika Serikat) menyusun dan menjelaskan program. Yang dikirim: target, menit yang bisa dipakai per hari, dan ringkasan mingguan latihan (jumlah ride, menit, beban, dan batas beban). Tidak dikirim: nama, email, umur, berat, lokasi, tidur, detak jantung, atau jawaban cek kesehatan. OpenRouter meneruskan permintaan ke penyedia model yang bisa berada di negara lain. Kami memakai paket gratis, jadi penyedia dapat menyimpan isi permintaan dan memakainya untuk mengembangkan produk atau melatih model mereka; di Google, isinya dapat dibaca peninjau manusia.

**5. Berapa lama disimpan**
Selama akunmu aktif. Bila koneksi intervals.icu dicabut, pengambilan data berhenti, tetapi data yang sudah tersimpan tetap ada sampai kamu memintanya dihapus. Permintaan penghapusan diselesaikan paling lama 30 hari.

**6. Hakmu**
Minta melihat, memperbaiki, menyalin, atau menghapus datamu lewat {kontak}. Izin akses dapat dicabut kapan saja di pengaturan intervals.icu.

**7. Keamanan & cookie**
Semua lalu lintas memakai HTTPS dan data tiap pengguna dipisahkan di database. Cookie hanya dipakai untuk login dan menghubungkan intervals.icu; tidak ada cookie iklan atau pelacak.

**8. Bukan layanan medis**
Saran PACEY bukan diagnosis dan bukan pemantauan darurat. Bila kamu merasakan nyeri dada, pingsan, atau sesak napas, hentikan latihan dan cari pertolongan medis.

**9. Perubahan**
Tanggal di atas diperbarui tiap kali isi berubah. Perubahan penting diberitahukan sebelum berlaku.

PACEY bukan bagian dari intervals.icu dan tidak didukung olehnya.

**English summary** (bila disetujui, § 7): 5–6 kalimat dengan isi sama, `lang="en"`, untuk peninjau intervals.icu.

## 5. Tata letak & perilaku
- Satu kolom baca ≤40rem, rata kiri, tanpa `AppShell`; wordmark PACEY kecil di atas menautkan ke `/masuk`.
- Hanya ringkasan yang memakai `Panel`; bagian lain teks biasa dengan `h2` Barlow Condensed. Tanpa akordeon: semua isi langsung terbaca dan bisa dicari.
- Kontak berupa tautan `mailto:` dengan target ≥44 px. Tidak ada tombol oranye karena tidak ada aksi utama.
- 320 px dan teks 200% tanpa gulir horizontal; terang & gelap; bisa dicetak apa adanya.
- State: hanya satu (statis, tanpa JS klien).

## 6. Selesai bila
- `https://pacey.web.id/privasi` menjawab 200 tanpa login, dan tautan di `/masuk` berfungsi.
- Tiap pernyataan § 4 dicocokkan dengan kode; `/impeccable audit` tanpa temuan kritis; semua gerbang lolos.

## 7. Keputusan pemilik
- Nama pengelola & kontak publik: PT Hanasta Digital Indonesia, hanastadigital@gmail.com (revisi pemilik 2026-12-22).
- Retensi setelah koneksi dicabut: disimpan sampai diminta dihapus; BR-ADM-03 di PRD direvisi.
- Ringkasan bahasa Inggris (pengecualian aturan UI Indonesia): ya.
- Lokasi server: arsitektur menulis Indonesia; lokasi IP VPS juga menunjuk Indonesia (ipinfo).
