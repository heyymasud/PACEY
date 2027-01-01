---
name: PACEY
description: Pelatih sepeda berbasis AI yang terasa seperti instrumen yang bisa disentuh.
colors:
  ground: "#e9e9ea"
  field: "#f6f6f7"
  ink: "#1a1b1e"
  muted: "#52555c"
  rule: "#c9cbd1"
  edge: "#6c7079"
  accent: "#1f2024"
  on-accent: "#ffffff"
  mark: "#7a5300"
  zone-1: "#b9bec8"
  zone-2: "#737d8e"
  zone-3: "#f4b82e"
  zone-4: "#d8452f"
  danger: "#a3241c"
  warn: "#933a00"
  alarm: "#9b1e17"
  ground-dark: "#1d1e21"
  field-dark: "#292a2e"
  ink-dark: "#f5f5f6"
  muted-dark: "#b4b6bc"
  rule-dark: "#43454b"
  edge-dark: "#9598a0"
  accent-dark: "#f3be45"
  on-accent-dark: "#211702"
  mark-dark: "#f7cb62"
  zone-1-dark: "#6f747f"
  zone-2-dark: "#a3abba"
  zone-3-dark: "#e39a45"
  zone-4-dark: "#ff6b52"
  danger-dark: "#ffa195"
  warn-dark: "#ff9f63"
typography:
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  heading:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
  data:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    fontFeature: "tnum"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
rounded:
  control: "22px"
  card: "28px"
  full: "9999px"
spacing:
  card-x: "20px"
  stack: "20px"
  section: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    height: "56px"
    width: "100%"
  data-field:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.card}"
    padding: "16px 20px"
  icon-button:
    textColor: "{colors.muted}"
    size: "44px"
---

# Design System: PACEY

## Overview

**Creative North Star: "Grafit"**

Dipilih pemilik pada 2026-12-24, menggantikan dunia "Layar Data Bike Computer". PACEY terasa seperti instrumen yang bisa disentuh: kaca untuk yang melayang, permukaan timbul untuk yang ditekan, cekungan untuk data. Warnanya grafit dan emas, dengan cahaya hangat tipis yang diam di belakang semua layar. Proses pemilihannya ada di [audit UI/UX](docs/shared/design/audits/uiux-menyeluruh.md).

Mode terang atau gelap mengikuti HP dan bisa diubah di Profil → Tampilan. Pilihannya disimpan per perangkat.

Brief layar yang disetujui sebelum 2026-12-24 masih menyebut istilah lama. Bacanya begini sampai tahap layarnya dikerjakan:

| Istilah lama | Sekarang |
|---|---|
| tombol oranye | tombol utama (grafit di terang, emas di gelap) |
| blok tinta terbalik (terpilih, hari ini) | cekungan bergaris emas |
| blok tinta terbalik (bendera merah) | blok merah timbul |
| garis tinta 2 px / 4 px (Perhatian / Istirahat) | kartu kaca berikon jingga / blok jingga |
| panel bergaris yang berbagi garis | kartu timbul dengan jarak |
| Barlow, Barlow Condensed, label kapital | Plus Jakarta Sans, label huruf biasa |

## Colors

Semua nilai hanya dari `src/_app/styles/tokens.css`; mode gelap lewat `data-theme="dark"` di `<html>`.

- **Aksi** (`accent`, `on-accent`): tombol utama, tujuan navigasi aktif, isi batang, lingkaran ikon info.
- **Emas penanda** (`mark`): pilihan terpilih, hari ini di daftar dan strip minggu, tanda "Baru", garis tren, tautan utama di kartu ride terakhir.
- **Tinta** (`ink`), **redup** (`muted`): teks utama dan teks pendukung.
- **Pembagi** (`rule`): garis di dalam kartu, hanya hiasan. **Tepi** (`edge`): batas isian, ≥3:1.
- **Jingga** (`warn`): peringatan. **Merah** (`alarm`): bendera merah dan lingkaran ikon galat. **`danger`**: teks galat.

- **Zona** (`zone-1`…`zone-4`; Zona 5 memakai `zone-4`): hanya untuk gambar latihan. Selalu ada nama zona atau angkanya dalam teks. Zona 3 di mode gelap lebih jingga dari emas tombol supaya blok latihan tidak terbaca sebagai tombol.

### Named Rules
**The Satu Aksi Utama Rule.** Satu tombol utama per layar. Saat ada usulan yang menunggu keputusan, tombol utamanya milik usulan itu. Pengecualian: tombol kirim bundar di Coach tetap berwarna utama seperti di mockup, dan pertanyaan bendera merah di Coach selalu memakai tombol utama, meski ada usulan yang menunggu, karena keselamatan didahulukan.

**The Bukan Warna Saja Rule.** Level keselamatan, label kepatuhan, dan zona HR selalu ikon + teks (NFR-ACC-02). Warna hanya menguatkan.

**The Makin Gawat Makin Penuh Rule.** Perhatian, cuaca, dan terkunci = kartu kaca dengan lingkaran ikon jingga. Istirahat = blok jingga penuh. Bendera merah = blok merah penuh, sama di kedua mode, tidak bisa ditutup.

**The Kontras Rule.** Teks ≥4,5:1 di titik terburuk permukaannya (termasuk cahaya latar dan isi yang lewat di belakang navigasi); batas isian dan tanda terpilih ≥3:1.

## Typography

**Plus Jakarta Sans** variabel untuk semuanya (fallback system-ui), dilayani sendiri lewat `next/font`. Angka biasa, bukan tabular: angka 1 tabularnya berkaki lebar. Spasi antarkata ditambah 0,08em karena spasi bawaannya sempit.

Satu peran = satu ukuran. Ukuran langsung (`text-[…]`) tidak dipakai di komponen.

| Peran | Kelas | Ukuran, tebal |
|---|---|---|
| Nama aplikasi (Masuk) | `type-brand` | 60, 800 |
| Judul pembuka (Persetujuan, onboarding) | `type-display` | 36, 800 |
| Hal utama layar: nama sesi, hitung mundur event | `type-hero` | 32, 800 |
| Judul layar di kepala | `type-title` (`TITLE_CLASS`) | 26, 800 |
| Kalimat hasil di kartu (hasil event, naik tier) | `type-value` | 26, 700 |
| Angka di dalam kartu (`DataField`, `VALUE_CLASS`) | `text-2xl` | 24, 700 |
| Judul bagian, di luar kartunya | `type-heading` | 20, 700 |
| Nama baris, isian, tombol utama | `text-lg` | 17, 600–700 |
| Isi | `text-base` | 16, 400–600 |
| Keterangan di bawah nama, label, sumber | `text-sm`, `LABEL_CLASS` | 14, 400–500, `muted` |
| Terkecil | `text-xs` 13, `type-nav` 12 | 500–600 |

- `text-lg` tanpa tebal hanya untuk yang dibaca sambil lalu atau saat genting: bendera merah, garis waktu makan, dan kalimat inti sesi.
- Kalimat utuh yang perlu dibaca (catatan kesehatan, pemberitahuan AI, keadaan kosong) tetap 16, walau `muted`.
- Peran besar mengecil di layar sempit atau teks 200%. Navigasi dan nama hari di strip minggu boleh 12 di bawah 360 px (harinya tertulis lagi di daftar).

**The Label-Lalu-Nilai Rule.** Label kecil `muted` di atas, nilai tebal `ink` di bawah. Tanpa huruf kapital semua.

## Layout

**The Satu Hal Utama Rule.** Tiap layar punya satu jawaban yang paling besar (`hero`), sisanya lebih tenang. Angka yang membawa catatan, sumber, atau penjelasan masuk kartu topiknya; yang berdiri sendiri (strip minggu, tombol pilihan) tetap tanpa kartu. Satu topik = satu kartu, bukan satu kartu per angka. Aturan lengkap: [komposisi-premium](docs/shared/design/briefs/komposisi-premium.md).

**Kepala layar** (`PageHeader`) sama di semua layar: kiri foto profil (empat tab) atau tombol kembali (layar dalam), lalu judul, lalu paling banyak dua tombol ikon di kanan. Lonceng notifikasi selalu di kanan atas tab, kecuali Coach yang memberi tempatnya ke tombol Darurat.

Mobile-first satu kolom, maks 40rem dan di tengah ruang yang tersisa, padding layar 20px. Judul ke isinya 12px, antar bagian 32px. Navigasi menempel di dasar layar, jadi isi diberi ruang bawah ekstra dan elemen lengket berada di atasnya. Desktop ≥1024px: navigasi di kiri; Hari ini, Program, Progres, Profil, Insight, dan Sesi dua kolom (`Columns` di dalam induk `data-wide`, maks 70rem), layar lain tetap kolom baca. Jarak bermakna dari token: sisi dalam tombol `px-key` dan `px-cta`, tepi atas layar `pt-top-safe`, tepat di atas navigasi `bottom-above-nav`. Urutan DOM = urutan di HP; peringatan selalu selebar layar di atas kedua kolom, putusan cuaca di atas dial. Dicek di 320 px, 375 px, dan desktop. Di teks sangat besar (lebar < 18,5rem) ikon hiasan di baris hilang supaya namanya tidak patah per huruf.

**Gerak.** Grafik, batang, dan busur dial tergambar sekali saat muncul (`draw-in`, `draw-arc`, 0,9 detik) dan tidak diulang saat data dimuat ulang. Angka utama dan teks tidak pernah menunggu gerak. Kursor: tombol naik 2px, panah baris bergeser 3px. Semua berhenti saat gerak dikurangi.

## Elevation & Depth

Permukaan adalah utilitas Tailwind di `tokens.css`. Pilih menurut perannya, jangan menulis `box-shadow` atau `backdrop-filter` di komponen.

| Utilitas | Peran |
|---|---|
| `hero` | Hal utama layar, satu per layar: gradasi hangat tipis |
| `surface` | Kartu isi: datar, garis tipis, tanpa bayangan |
| `dock` | Navigasi yang menempel di dasar layar HP |
| `glass` | Kartu yang perlu menonjol: peringatan, usulan, satu hal yang diperbaiki |
| `bar` | Kaca yang dilewati isi: kotak tulis Coach, pesan melayang |
| `well` | Cekungan: data, jalur batang, tombol nonaktif, daftar di dalam formulir |
| `field-box` | Isian: cekungan bergaris `edge` |
| `key` | Yang bisa ditekan, timbul |
| `picked` | Terpilih: cekungan bergaris emas |
| `accent-fill` | Tombol utama dan tujuan aktif |
| `warn-block`, `alarm-block` | Blok peringatan penuh; tombol di dalamnya menyesuaikan sendiri |

- `backdrop-filter` hanya di `bar` dan `dock`; yang lain berada di atas latar polos sehingga tidak perlu.
- `prefers-reduced-transparency`: semua kaca menjadi bidang padat. Mode kontras tinggi: garis transparan menjadi garis nyata.
- Kartu timbul tidak disarangkan di kartu timbul; di dalamnya pakai `well`, `key`, atau garis `rule`. Isian, cekungan, dan tombol nonaktif tidak ditaruh di dalam blok peringatan penuh.

## Shapes

Kartu 28px (`rounded-card`), isian dan pilihan 22px (`rounded-control`), bilah melayang 36px (`rounded-bar`) dengan isi sepusat 30px (`rounded-bar-item`), batang kecil 4px (`rounded-bit`), tombol dan label status penuh. Isi yang menyentuh tepi kartu mengikuti lengkungnya.

## Components

- **Button:** `utama` 56px selebar kolom; `biasa` timbul 48px; `teks` bergaris bawah 44px. Hover naik 2px (garis bawah saat gerak dikurangi), ditekan turun 1px, nonaktif = cekungan dengan teks redup, proses = roda berputar, label berganti, fokus tetap. `teks` hanya untuk langkah kecil di samping isian atau tombol lain, bukan aksi utama maupun aksi berbahaya.
- **ChoiceField / TapChoice:** radio dan checkbox asli; tiap pilihan satu tombol timbul, terpilih = `picked` + tanda di kontrolnya.
- **SelectField / DateField (`PickerField`):** kotak isian yang membuka lembar: daftar dengan tanda centang, atau kalender sebulan. `<select>` dan `<input type="date">` bawaan browser tidak dipakai karena tampilannya berbeda di tiap perangkat.
- **TextField:** label selalu terlihat; fokus = outline tinta 3px mengelilingi isian; galat terhubung `aria-describedby`.
- **StatusBanner:** lingkaran ikon + judul, penjelasan, aksi. Nada: info, perhatian, terkunci, istirahat, bahaya, galat.
- **Panel / PanelPart / PanelLink:** judul di luar, isi dalam satu `surface`. `PanelPart` membagi kartu dengan garis selebar kartu: catatan, sumber, atau angka lain dari topik yang sama. `PanelLink` = baris penuh berpanah ke layar lain; emas hanya untuk tautan utama layarnya ("Lihat ulasan coach").
- **Garis di dalam kartu:** selebar kartu = bagian berbeda; menjorok dari teksnya (`ICON_LINE_CLASS`, `TEXT_LINE_CLASS`) = baris sejenis.
- **DataField:** berkelompok di dalam kartunya; data kosong berupa kalimat, bukan 0. `isRow` = label di kiri, nilai di kanan, untuk nilai yang bisa berupa kalimat (kondisi tubuh).
- **Badge:** ikon + teks. **InfoTip:** nama awam + "?" yang membuka lembar berisi istilah teknis dan penjelasannya.
- **HrChart:** detak per menit sebagai garis tinta di atas bidang berwarna zona yang memudar ke bawah; hanya SVG. Versi rinci punya garis batas zona target dan menit. Menit per zona selalu tertulis di layar yang sama atau di tautannya.
- **SessionBars:** sesi dalam gambar kecil di baris usulan; lebar = menit, batang tinggi = blok inti. Nama dan durasinya selalu tertulis di dekatnya.
- **SessionDial:** gambar khas sesi. Satu putaran = durasi, busur tebal = blok inti berangka menit bila muat, tengahnya total menit; istirahat = dial kosong berikon. Keterangannya selalu tertulis di bawahnya.
- **Garis waktu:** `ol` dengan lingkaran ikon di atas satu garis; langkah biasa = `well`, yang dicari mata di jalan (berhenti makan) = `accent-fill` dengan angka menit besar. Lingkarannya penanda, bukan tombol.
- **ListGroup / ListRow:** satu kartu per kelompok, barisnya dipisah garis. Satu baris = satu tombol penuh: ikon di `well`, nama, nilai sekarang, panah. Tanpa panah = langsung berjalan; ikon berputar selama proses. Alamat luar memakai ikon keluar.
- **FileField:** satu tombol timbul "Pilih file" dengan nama file terpilih; tombol bawaan browser tidak tampil.
- **Memuat:** kerangka berbentuk isinya nanti (`ListSkeleton` untuk daftar), berdenyut pelan; diam bila gerak dikurangi.
- **EmptyState:** ikon di `well`, judul, kapan terisi, dan satu aksi bila ada.
- **PageHeader:** lihat § Layout. **BackLink:** tombol ikon bundar 44px; kembali ke layar sebelumnya bila ada.
- **Aksi akun:** Keluar dan Hapus akun di kelompok terakhir Profil. Di Persetujuan keduanya di balik ikon akun dan "Tidak setuju?", bukan tombol lepas di halaman.
- **Strip minggu:** tujuh tanggal tanpa kartu; hari ini lingkaran `ink`, di bawahnya centang, silang, bendera, atau titik, jadi statusnya bukan hanya warna.
- **Pesan obrolan:** pengguna = `accent-fill` di kanan, coach = `glass` di kiri; sudut bawah di sisi pengirim lancip. Penanda hari = pil padat `field` yang menempel di atas; `top-fade` memudarkan isi di baliknya, `bottom-fade` di balik kotak tulis sampai tepi bawah. Tombol kecil yang melayang di atas teks memakai `key` yang padat, bukan kaca.
- **Sheet:** mengubah atau mengisi sesuatu. `<dialog>` bawaan browser dari dasar layar, sudut atas 28px, pegangan, judul, dan X; tombol simpan menempel di dasar. Ditutup lewat geser ke bawah, ketuk luar, tombol kembali, Esc, atau X; isian yang berubah menanyakan "Buang perubahan?". Gagal menyimpan = tetap terbuka, pesannya di atas tombol. Desktop ≥1024px: dialog di tengah.
- **ActionSheet:** beberapa aksi untuk satu benda (sesi, event, ingatan, pengguna), dibuka tombol tiga titik (`MoreButton`) atau barisnya sendiri. Yang berbahaya paling bawah, merah.
- **ConfirmDialog:** keputusan berakibat besar. Judulnya pertanyaan, isinya akibatnya, fokus di judul supaya Enter tidak langsung menyetujui.
- **Toast:** hasil aksi, satu dalam satu waktu, di atas navigasi. `berhasil` dan `info` hilang sendiri dan berhenti dihitung selama disorot; `gagal` menetap dengan "Coba lagi". Di lembar: sebaris di bawah judulnya, tidak menutupi isinya. Bukan untuk peringatan keselamatan, program terkunci, koneksi terputus, atau galat isian.
- **Avatar:** SVG dari kode (`entities/progress`), 6 tier × pria/wanita, selalu berteks alternatif. Warnanya token `--c-avatar-*`, hanya untuk gambar ini.
- **Grafik tren:** garis emas, area tipis, titik di hari terakhir; angka, arah, dan artinya tertulis.
- **Navigasi:** Hari ini, Program, Coach, Progres; ikon + teks, menempel di dasar (`dock`), aktif = `mark` + `aria-current`. Layar dalam tetap menyalakan tab asalnya.
- **Hover:** kursor pointer di semua yang bisa diklik; tautan bergaris bawah menebal.

## Do's and Don'ts

- **Do** ambil warna, huruf, dan permukaan hanya dari `tokens.css`; ikon dari `lucide-react`; target sentuh ≥44px.
- **Do** cek kedua mode dan kontras di titik terburuk.
- **Don't** menampilkan hasil aksi, formulir ubah, atau konfirmasi di sela halaman; pakai toast, lembar, atau dialog.
- **Don't** menulis hex, `rgb()`, warna bawaan Tailwind, bayangan, `text-[…]`, atau `rounded-[…]` di komponen; ESLint menolaknya.
- **Don't** menumpuk kaca di atas kaca atau memakai kaca untuk isi biasa.
- **Don't** meniru tampilan aplikasi olahraga lain, atau membuat pesan keselamatan lucu maupun samar.
- **Don't** menampilkan papan peringkat, koin, atau hukuman; perayaan naik tier hanya sekali, dan bukti progres langsung di bawahnya.
