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
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  heading:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
  data:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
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

Mode terang atau gelap mengikuti HP dan bisa diubah di Pengaturan → Tampilan. Pilihannya disimpan per perangkat.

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

- **Judul layar** (`TITLE_CLASS`): 800, 2.25rem, mengecil di layar sempit.
- **Judul bagian** (`type-heading`): 700, 1.25rem.
- **Angka** (`DataField`): 700, 1.5rem; angka utama kartu `type-value` 1.875rem; nama sesi dan penilaian `type-hero` 800, 2.5rem.
- **Isi:** 400–600, 1rem–1.0625rem. **Label** (`LABEL_CLASS`): 500, 0.875rem, `muted`. Terkecil 0.8125rem, kecuali navigasi dan nama hari di strip minggu di bawah 360 px (0.75rem; harinya tertulis lagi di daftar).

**The Label-Lalu-Nilai Rule.** Label kecil `muted` di atas, nilai tebal `ink` di bawah. Tanpa huruf kapital semua.

## Layout

Mobile-first satu kolom, maks 40rem dan di tengah ruang yang tersisa, padding layar 20px. Jarak antar kartu 20px, antar kelompok 24px. Navigasi mengambang di bawah, jadi isi diberi ruang bawah ekstra dan elemen lengket berada di atasnya. Desktop ≥1024px: navigasi di kiri; Hari ini, Insight, dan Sesi dua kolom (`Columns` di dalam induk `data-wide`, maks 70rem), layar lain tetap kolom baca. Urutan DOM = urutan di HP; peringatan selalu selebar layar di atas kedua kolom, putusan cuaca di atas dial. Dicek di 320 px, 375 px, dan desktop.

**Gerak.** Grafik, batang, dan busur dial tergambar sekali saat muncul (`draw-in`, `draw-arc`, 0,9 detik) dan tidak diulang saat data dimuat ulang. Angka utama dan teks tidak pernah menunggu gerak. Kursor: tombol naik 2px, panah baris bergeser 3px. Semua berhenti saat gerak dikurangi.

## Elevation & Depth

Permukaan adalah utilitas Tailwind di `tokens.css`. Pilih menurut perannya, jangan menulis `box-shadow` atau `backdrop-filter` di komponen.

| Utilitas | Peran |
|---|---|
| `surface` | Kartu isi, timbul |
| `glass` | Kartu yang perlu menonjol: peringatan, usulan, satu hal yang diperbaiki |
| `bar` | Kaca yang dilewati isi: navigasi, kotak tulis Coach, pesan melayang |
| `well` | Cekungan: data, jalur batang, tombol nonaktif, daftar di dalam formulir |
| `field-box` | Isian: cekungan bergaris `edge` |
| `key` | Yang bisa ditekan, timbul |
| `picked` | Terpilih: cekungan bergaris emas |
| `accent-fill` | Tombol utama dan tujuan aktif |
| `warn-block`, `alarm-block` | Blok peringatan penuh; tombol di dalamnya menyesuaikan sendiri |

- `backdrop-filter` hanya di `bar`; yang lain berada di atas latar polos sehingga tidak perlu.
- `prefers-reduced-transparency`: semua kaca menjadi bidang padat. Mode kontras tinggi: garis transparan menjadi garis nyata.
- Kartu timbul tidak disarangkan di kartu timbul; di dalamnya pakai `well`, `key`, atau garis `rule`. Isian, cekungan, dan tombol nonaktif tidak ditaruh di dalam blok peringatan penuh.

## Shapes

Kartu 28px (`rounded-card`), isian dan pilihan 22px (`rounded-control`), tombol dan label status penuh. Isi yang menyentuh tepi kartu mengikuti lengkungnya.

## Components

- **Button:** `utama` 56px selebar kolom; `biasa` timbul 48px; `teks` bergaris bawah 44px. Hover naik 2px (garis bawah saat gerak dikurangi), ditekan turun 1px, nonaktif = cekungan dengan teks redup, proses = label berganti dan fokus tetap.
- **ChoiceField / TapChoice:** radio dan checkbox asli; tiap pilihan satu tombol timbul, terpilih = `picked` + tanda di kontrolnya.
- **TextField / SelectField:** label selalu terlihat; fokus = outline tinta 3px mengelilingi isian; galat terhubung `aria-describedby`.
- **StatusBanner:** lingkaran ikon + judul, penjelasan, aksi. Nada: info, perhatian, terkunci, istirahat, bahaya, galat.
- **DataField:** berkelompok di dalam satu `well`; data kosong berupa kalimat, bukan 0.
- **Badge:** ikon + teks. **InfoTip:** nama awam + "?" yang membuka istilah teknis di tempat.
- **HrChart:** detak per menit sebagai garis tinta di atas bidang berwarna zona yang memudar ke bawah; hanya SVG. Versi rinci punya garis batas zona target dan menit. Menit per zona selalu tertulis di layar yang sama atau di tautannya.
- **SessionBars:** sesi dalam gambar kecil di baris usulan; lebar = menit, batang tinggi = blok inti. Nama dan durasinya selalu tertulis di dekatnya.
- **SessionDial:** gambar khas sesi. Satu putaran = durasi, busur tebal = blok inti berangka menit bila muat, tengahnya total menit; istirahat = dial kosong berikon. Keterangannya selalu tertulis di bawahnya.
- **Garis waktu:** `ol` dengan lingkaran ikon di atas satu garis; langkah biasa = `well`, yang dicari mata di jalan (berhenti makan) = `accent-fill` dengan angka menit besar. Lingkarannya penanda, bukan tombol.
- **Baris pengaturan:** satu kartu per kelompok, barisnya dipisah garis; "Ubah" membuka di tempat, panah ke kanan membuka halaman lain.
- **Memuat:** kerangka kartu berdenyut pelan; diam bila gerak dikurangi.
- **BackLink:** pil kaca di atas judul halaman dalam.
- **Strip minggu:** tujuh lingkaran di satu kartu kaca; bentuknya berbeda per status, bukan hanya warnanya.
- **Pesan obrolan:** pengguna = `accent-fill` di kanan, coach = `glass` di kiri; sudut bawah di sisi pengirim lancip. Penanda hari = pil padat `field` yang menempel di atas; `top-fade` memudarkan isi di baliknya, `bottom-fade` di balik kotak tulis sampai tepi bawah. Tombol kecil yang melayang di atas teks memakai `key` yang padat, bukan kaca.
- **Dialog:** `<dialog>` bawaan browser dengan `surface`, hanya untuk laporan gejala darurat di Coach karena posisi baca tidak boleh hilang.
- **Avatar:** SVG dari kode (`entities/progress`), 6 tier × pria/wanita, selalu berteks alternatif. Warnanya token `--c-avatar-*`, hanya untuk gambar ini.
- **Grafik tren:** garis emas, area tipis, titik di hari terakhir; angka, arah, dan artinya tertulis.
- **Navigasi:** pil kaca, empat tujuan ikon + teks; aktif = `accent-fill` + `aria-current`.
- **Hover:** kursor pointer di semua yang bisa diklik; tautan bergaris bawah menebal.

## Do's and Don'ts

- **Do** ambil warna, huruf, dan permukaan hanya dari `tokens.css`; ikon dari `lucide-react`; target sentuh ≥44px.
- **Do** cek kedua mode dan kontras di titik terburuk.
- **Don't** menulis hex atau bayangan di komponen.
- **Don't** menumpuk kaca di atas kaca atau memakai kaca untuk isi biasa.
- **Don't** meniru tampilan aplikasi olahraga lain, atau membuat pesan keselamatan lucu maupun samar.
- **Don't** menampilkan papan peringkat, koin, atau hukuman; perayaan naik tier hanya sekali, dan bukti progres langsung di bawahnya.
