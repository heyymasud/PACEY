# Brief — Komposisi premium (kerangka, profil, tab, dan susunan layar)

Status: **disetujui pemilik 2026-12-26** lewat dialog, dengan rancangan gelap dan terang (Hari ini, Program, Profil, Persetujuan, pemilih). Tab bawah: **Hari ini · Program · Coach · Progres**.
Menggantikan bagian tata letak di brief lain bila bertentangan. Makna teks keselamatan dan `server/rules` tidak berubah.

## 1. Kenapa terasa murahan (hasil penilaian layar)

- Semua kartu berbobot sama dan ditumpuk: Hari ini memuat 9 kartu, jadi tidak ada satu jawaban yang menonjol.
- Tidak ada kepala layar: tanpa foto profil, tanpa tempat tetap untuk kembali, notifikasi, dan aksi.
- Program dan Progres, dua isi utama aplikasi latihan, tersembunyi di lipatan dan di Pengaturan.
- Aksi akun ditumpuk rata kiri tanpa hubungan (Persetujuan); pemilih memakai bawaan browser.
- Bayangan ganda di setiap kartu, ikon, dan angka membuat semuanya minta perhatian.

## 2. Aturan komposisi

1. **Satu hal utama per layar.** Tampil pertama, paling besar, satu tombol utama. Sisanya lebih kecil atau satu ketukan lebih dalam.
2. **Kepala layar tetap.** Kiri: foto profil (empat tab) atau tombol kembali (layar dalam). Tengah: judul. Kanan: aksi. Jarak dan ukurannya sama di semua layar.
3. **Judul bagian di luar kartu**, sejajar tepi kiri layar. Kartu hanya untuk isi yang memang satu benda. Sejak 2027-01-01 (disetujui pemilik): angka yang membawa catatan, sumber, atau penjelasan masuk kartu topiknya, dan yang setopik digabung dalam satu kartu. Strip minggu dan tombol pilihan tetap tanpa kartu.
4. **Jarak:** 8 di dalam kelompok, 12 judul ke isi, 32 antar bagian.
5. **Permukaan datar:** satu garis tipis, tanpa bayangan ganda. Bayangan hanya untuk yang melayang (lembar, toast) dan tombol utama.
6. **Baris pengaturan:** ikon, nama, nilai di kanan, panah.
7. **Tidak ada pemilih bawaan browser** untuk pilihan dan tanggal: pakai lembar sendiri.

### Satu aturan kartu (disetujui pemilik 2027-01-01, berlaku di semua layar)

- Satu topik = satu kartu, termasuk daftar hari di Program dan tiga ukuran di Ringkasan.
- Tanpa kartu hanya: strip tujuh tanggal, dial sesi dan kalimatnya, tombol pilihan, isian formulir, tombol utama, dan kalimat pengantar.
- Angka atau kalimat terpenting layar memakai `hero`, juga di laporan minggu dan rapor bulan.
- Angka di dalam kartu: label di atas (di kiri bila berupa baris), nilai 24 px, satuan 14 px. Data kosong: "Belum ada data".
- Catatan dan sumber menempel di kartu topiknya, atau tepat di bawah kartu terakhirnya bila topiknya beberapa kartu.
- Garis selebar kartu memisahkan bagian berbeda; garis menjorok memisahkan baris sejenis.
- Menuju layar lain dari dalam kartu = baris penuh berpanah. Garis bawah hanya untuk tautan di dalam kalimat dan sumber.
- Cuaca memakai satu susunan di Hari ini, Sesi, dan Event.
- Kerangka memuat mengikuti bentuk isinya.
- Pengecualian: "Kata coach", kartu peringatan dan usulan, EmptyState, dan lipatan menyimpan judul di dalam kartunya.

Dasar dan temuannya: [audit konsistensi kartu](../audits/konsistensi-kartu.md).

## 3. Isi tiap tab

| Tab | Isi, berurutan |
|---|---|
| Hari ini | sapaan, peringatan dan usulan, minggu sekilas, kartu sesi, check-in dan kondisi tubuh, cuaca, berikutnya, sinkron |
| Program | kemajuan minggu, daftar hari, penjelasan minggu dan beban, menuju event |
| Coach | obrolan |
| Progres | tier, misi, yang berubah, tren, ride terakhir, lencana, ringkasan |
| Profil (dari foto) | identitas, angka tubuh, Latihan, Perangkat dan data, Aplikasi, Akun |
| Notifikasi (dari lonceng) | daftar kabar |

## 4. Persetujuan

Kepala: PACEY, bahasa, menu akun. Judul besar, empat fakta, lalu dua kotak centang dan satu tombol utama. "Tidak setuju?" berdiri di bawah tombol utama dan membuka lembar berisi Keluar dan Hapus akun.

## 5. Yang tidak berubah

Peringatan keselamatan, bendera merah, kunci program, koneksi terputus, dan galat isian tetap terlihat di halaman. Kontras AA, target sentuh ≥44 px, teks 200%, gerak dikurangi, dan keyboard tetap berlaku.

## 6. Rujukan

Oura (tiga tab, Today diawali satu hal terpenting), Runna (foto profil di Home, sesi hari ini paling atas, progres minggu), Apple HIG (Layout, Tab bars, Toolbars, Buttons), NN/G "Why Does a Design Look Good?".
