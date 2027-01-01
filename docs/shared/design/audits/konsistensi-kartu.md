# Audit konsistensi kartu dan bagian, semua layar

2027-01-01. Status: **semua 12 temuan disetujui pemilik dan sudah dibangun** (UX-20 di [checklist](../../plan/sprint-checklist.md)). Nomor baris di bawah merujuk kode sebelum perbaikan.

Cara: build produksi dengan data uji lokal (akun terisi, kosong, terkunci, baru), 23 rute. Layar utama diambil di 375 dan 1280 px, gelap dan terang; keadaan kosong, terkunci, onboarding, memuat, galat, dan 38 lembar/dialog di 375 px gelap. Cuaca tersedia, laporan mingguan berisi, dan level Terlatih ditiru di browser. Setiap temuan dicocokkan dengan kodenya.

## Satu aturan kartu

1. Judul bagian di luar kartu, rata tepi kiri; judul ke kartu 12 px, antar bagian 32 px.
2. Isi bagian (angka, daftar yang bisa diketuk, penjelasan, hasil) ada di satu kartu. Satu topik = satu kartu.
3. Tanpa kartu hanya: strip tujuh tanggal, dial sesi dan kalimatnya, tombol pilihan, isian formulir, tombol utama, dan kalimat pengantar di bawah judul layar.
4. Satu angka atau kalimat terpenting di layar memakai kartu `hero`.
5. Angka di dalam kartu: label di atas (atau di kiri bila berupa baris), nilai 24 px, satuan 14 px.
6. Catatan dan sumber berada di kartu topiknya, di bawah garis selebar kartu. Bila topiknya beberapa kartu, tepat di bawah kartu terakhirnya.
7. Garis selebar kartu memisahkan bagian yang berbeda; garis menjorok memisahkan baris yang sejenis.
8. Menuju layar lain dari dalam kartu = baris penuh dengan panah. Tautan bergaris bawah hanya di dalam kalimat dan untuk sumber.

Pengecualian yang disengaja: "Kata coach" (kepala pesan berlogo), kartu peringatan dan usulan (judul menyatu dengan ikonnya), EmptyState, dan lipatan (judulnya adalah tombolnya).

## Temuan

P1 = terlihat jelas dan melanggar aturan; P2 = beda bentuk untuk hal yang sama; P3 = kecil.

| # | Nilai | Layar | Temuan | Bukti kode | Usul |
|---|---|---|---|---|---|
| 1 | P1 | Program | Daftar tujuh hari tanpa kartu, padahal daftar yang sama berkartu di onboarding langkah 8 dan semua daftar lain berkartu. Kerangka memuatnya pun berkartu, jadi bentuknya berubah saat data datang | `program/ui/ProgramView.tsx:61`, `:50` | Daftar masuk kartu; judul, hitungan, dan batang tetap di luar |
| 2 | P1 | Sesi, Event, Hari ini | Cuaca punya dua tata letak: tiga angka sejajar dan susunan bertumpuk. "Hujan Ringan" dan "Hujan ringan". Penjelasan "?" untuk AQI tidak ada di Hari ini | `weather/ui/WeatherPanel.tsx:20-29`, `WeatherLine.tsx:19-25` | Satu tata letak untuk semua, tiga angka, dengan "?" |
| 3 | P1 | Ringkasan | Tiga kartu untuk tiga angka, nilai 32 px. Kebugaran yang sama 24 px di Progres dan panahnya berbeda. Jarak antarkartu 20 px | `progress/ui/MetricsView.tsx:15-17`, `:41-42` | Satu kartu, tiga bagian, nilai 24 px |
| 4 | P1 | Insight, Coach kosong, Stok | Judul bagian di dalam kartu, tetangganya di luar | `insight/ui/ProgramImpact.tsx:15-16`, `chat/ui/EmptyChat.tsx:15-16`, `fueling-stock/ui/LevelRow.tsx:11-12` | Judul keluar dari kartu |
| 5 | P1 | Laporan, Rapor, Event lewat | Angka utama tanpa kartu, sedangkan Hari ini, Event, dan Progres memakai `hero`. Hasil event tanpa kartu, tetapi berkartu saat ride-nya belum ada | `progress/ui/WeeklyReportView.tsx:28-31`, `MonthlyReportView.tsx:24-27`, `event/ui/ResultPanel.tsx:12`, `:15` | Angka utama masuk `hero`; hasil event berkartu dengan judul baru "Hasilnya" |
| 6 | P2 | Progres | "Lihat rapor bulan lalu" bergaris bawah, "Lihat ulasan coach" berupa baris | `progress/ui/ProgressView.tsx:46`, `RideList.tsx:30` | Keduanya baris penuh di bawah garis; warna emas ulasan tetap (disengaja, DESIGN.md) |
| 7 | P2 | Hari ini, Progres | "Detak rehat" dan "detak istirahat" untuk hal yang sama, bahkan di satu kartu saat datanya kosong | `today/ui/BodyPanel.tsx:20`, `today/lib/safety-texts.ts:15`, `progress/ui/ProofList.tsx:8` | "Detak istirahat" di semua tempat |
| 8 | P2 | Stok, Admin | Catatan terlepas dari topiknya. Sumber angka makanan ada di bawah "Level"/"Tidak ada di daftar?"; di desktop pindah kolom. Catatan privasi Admin menggantung di antara dua bagian | `fueling-stock/ui/StockView.tsx:84`, `admin/ui/AdminPage.tsx:16` | Sumber di bawah daftar makanan; catatan Admin di bawah "Pengguna" |
| 9 | P3 | Progres, Profil | Kebugaran 26 px di Tren dan 24 px di kartu sebelahnya. Di Profil nilai di atas labelnya dan data kosong berupa "–", bukan kalimat | `progress/ui/TrendPanel.tsx:37`, `settings/ui/ProfileHeader.tsx:10-17` | 24 px; Profil memakai `DataField` |
| 10 | P3 | Stok, Memori, Admin, kerangka memuat | Jarak 16, 20, atau 24 px antar bagian | `StockView.tsx:47`, `:76`, `MemoriesView.tsx:20`, `UserList.tsx:31`, `ListSkeleton.tsx:9`, `WeeklyReportView.tsx:16`, `MonthlyReportView.tsx:16` | 32 px antar bagian |
| 11 | P3 | Program, Notifikasi, Sesi (Bawa) | Garis di dalam kartu tidak mengikuti satu pola | `program/ui/WeekDetail.tsx:14`, `notifications/ui/NotificationsView.tsx:33`, `session/ui/FuelingPlan.tsx:31` | Ikuti aturan 7 |
| 12 | P3 | Event, Insight | Kata data kosong berbeda: "Belum ada", "Belum tersedia", "Belum ada data". Kerangka memuat Event berupa daftar, isinya bukan daftar | `insight/ui/RideNumbers.tsx:21`, `weather/ui/WeatherPanel.tsx:25`, `event/ui/EventView.tsx:109` | "Belum ada data" untuk angka; kerangka mengikuti isi |

## Per layar

| Layar | Hasil |
|---|---|
| Hari ini | 2, 7; kondisi tubuh dan cuaca sudah berkartu (UX-19) |
| Program | 1, 11 |
| Sesi | 2, 11 |
| Coach | 4 (obrolan kosong); gelembung obrolan konsisten |
| Yang coach ingat | 10 |
| Progres | 6, 9 |
| Ringkasan | 3 |
| Insight | 4, 12; Angka ride dan zona sudah berkartu (UX-19) |
| Laporan minggu, Rapor bulan | 5, 10 |
| Event (daftar, tambah) | Konsisten |
| Event (detail) | 2, 5, 12 |
| Stok fueling | 4, 8, 10 |
| Profil | 9 |
| Notifikasi | 11 |
| Admin | 8, 10 |
| Onboarding, Persetujuan, Masuk, Undangan, Privasi | Konsisten dengan pola halaman pembukanya |
| Keadaan galat dan tidak ada | Konsisten: kartu "Belum bisa dibuka" + "Coba lagi" di 10 layar yang dicoba |
| Lembar dan dialog | Judul, X, dan tombol simpan konsisten di 38 lembar |

## Di luar soal kartu

- Hari ini, setelah memilih "Sakit": toast "Tercatat" menutupi sebagian pilihan di lembar "Sakitnya seperti apa?" selama beberapa detik (375 px). Perlu tugas sendiri.

## Belum diperiksa

- Lembar/dialog, onboarding, akun kosong, akun terkunci, memuat, dan galat di desktop atau mode terang.
- Layar admin untuk akun nonaktif, naik tier, dan event dengan rute GPX.
- Rancangan di 320 px dan teks 200%; ini dicek saat dibangun.
