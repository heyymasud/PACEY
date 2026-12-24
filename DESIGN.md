---
name: PACEY
description: Pelatih sepeda berbasis AI yang dibaca seperti layar data bike computer.
colors:
  ground: "#e6e9e2"
  field: "#f3f5f0"
  ink: "#0b0c0d"
  muted: "#4b5149"
  rule: "#7d847a"
  accent: "#ff5a1f"
  on-accent: "#0b0c0d"
  danger: "#a3241c"
  ground-dark: "#0b0c0d"
  field-dark: "#151719"
  ink-dark: "#e9ece6"
  muted-dark: "#a1a79d"
  rule-dark: "#6b7169"
  accent-dark: "#ff6a33"
  danger-dark: "#ff8a7a"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  data:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    fontFeature: "tnum"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.05em"
rounded:
  none: "0px"
spacing:
  field-x: "16px"
  stack: "16px"
  section: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    height: "56px"
    width: "100%"
  data-field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px 16px 8px"
  icon-button:
    textColor: "{colors.muted}"
    size: "44px"
---

# Design System: PACEY

## Overview

**Creative North Star: "Layar Data Bike Computer"**

Dunia visual ini dipilih pemilik pada 2026-12-21 (seed `093cc20a`). PACEY dibaca seperti layar data di setang: satu field besar menjawab pertanyaan saat ini, field-field kecil berlabel tersusun di sekitarnya dalam grid bergaris 1px. Mode terang adalah kaca LCD transflektif abu-hijau yang tetap terbaca di bawah terik; mode gelap adalah layar berlampu latar hitam untuk subuh dan malam. Mode mengikuti `prefers-color-scheme`.

Kepadatannya instrumen, bukan dekorasi: tinta segmen hitam, label kapital kecil, angka Barlow Condensed tabular besar. Dunia ini menolak kartu metrik berbayang dan ring progres khas app fitness, juga rasa klinis/medis, main-main, atau "AI chat". Pengguna melirik, langsung tahu satu hal yang harus dilakukan, lalu bertindak dengan satu tap.

**Key Characteristics:**
- Grid bergaris 1px (`rule`) sebagai satu-satunya pembagi; tanpa kartu, bayangan, atau sudut membulat.
- Angka dan isian memakai Barlow Condensed tabular; teks berjalan memakai Barlow.
- Oranye hanya untuk satu aksi utama per layar.
- Terang dan gelap setara; kontras diuji di kedua mode.

## Colors

Palet netral abu-hijau LCD dengan satu aksen oranye sinyal; semua nilai hanya dari `src/_app/styles/tokens.css`.

### Primary
- **Oranye Sinyal** (`accent`; gelap `accent-dark`): hanya latar tombol aksi utama, dan warna caret. Teks di atasnya `on-accent` (tinta hitam) di kedua mode.

### Neutral
- **Kaca LCD** (`ground` / `ground-dark`): latar halaman.
- **Bidang Data** (`field` / `field-dark`): latar field data di atas ground.
- **Tinta Segmen** (`ink` / `ink-dark`): teks utama, angka, outline fokus, latar seleksi.
- **Label Redup** (`muted` / `muted-dark`): label field, teks pendukung, ikon sekunder (≥7:1).
- **Garis Grid** (`rule` / `rule-dark`): border 1px field dan pembagi; ≥3:1 terhadap ground dan field di kedua mode (WCAG 1.4.11).
- **Merah Galat** (`danger` / `danger-dark`): pesan error formulir, selalu disertai teks dan, untuk galat global, ikon.

### Named Rules
**The Satu Oranye Rule.** Aksen oranye hanya untuk aksi utama; tidak ada aksen kedua. Link, toggle, dan status memakai tinta.

**The Bukan Warna Saja Rule.** Level keselamatan (Perhatian / Istirahat / Bendera merah), label kepatuhan, dan zona HR selalu tampil sebagai teks + ikon, tidak pernah warna saja (NFR-ACC-02).

**The Kontras Rule.** Teks ≥4,5:1; garis grid dan komponen non-teks ≥3:1 terhadap ground dan field, di terang dan gelap.

**The Tinta Saja Rule** (keputusan pemilik 2026-12-22). Level keselamatan, label kepatuhan, dan zona HR tidak punya warna sendiri: dibedakan lewat ikon, teks, dan ketebalan garis tinta (Perhatian 2px, Istirahat 4px); Bendera merah = blok tinta terbalik penuh. `danger` hanya untuk galat, `accent` hanya untuk aksi utama.

## Typography

**Display/Data Font:** Barlow Condensed 600/700 (fallback Barlow, system-ui)
**Body Font:** Barlow 400/500/600 (fallback system-ui)

**Character:** Kondensasi sempit ala angka bike computer untuk data dan judul; Barlow biasa yang hangat dan lugas untuk kalimat. Seluruh halaman memakai angka tabular.

### Hierarchy
- **Display** (Barlow Condensed 700, 4.5rem, line-height 1, tracking rapat): nama produk / satu angka utama layar.
- **Data** (Barlow Condensed 600, 1.5rem): isi field data dan input. Tombol utama memakai versi 700, kapital, tracking lebar.
- **Body** (Barlow 400–500, 1rem–1.125rem): kalimat, tagline, bantuan, pesan galat.
- **Label** (Barlow 600, 0.75rem, kapital, tracking lebar, warna `muted`): label field di atas nilainya.

### Named Rules
**The Label-Lalu-Nilai Rule.** Setiap field data = label kapital kecil `muted` di atas, nilai Barlow Condensed besar `ink` di bawah.

## Layout

Mobile-first satu kolom. Halaman login: konten di tengah layar (`min-h-dvh`), padding 20px horizontal / 40px vertikal, kolom maks 24rem (≥640px: 28rem dengan bingkai garis grid 1px dan padding 40px). Ritme vertikal: 32px antar blok besar, 16px antar elemen formulir. Field data ditumpuk dalam satu bingkai `rule`, dipisah garis 1px, padding 16px horizontal. Target sentuh minimal 44px (input `h-11`, tombol ikon 44×44, tombol utama 56px). Dicek di 375px dan desktop.

## Elevation & Depth

Datar sepenuhnya. Tidak ada bayangan; kedalaman hanya dari perbedaan tonal `ground` → `field` dan garis grid 1px. Fokus memakai outline tinta 3px (offset 2px) secara global; di dalam field, outline 2px di dalam batas field.

### Named Rules
**The Layar-Datar Rule.** Layar LCD tidak punya bayangan. Tidak ada `box-shadow`, blur, atau glow.

## Shapes

Sudut siku (0px) di semua elemen. Bentuk dibangun dari garis 1px warna `rule`, persegi panjang penuh lebar kolom, dan grid. Tidak ada pil, kartu membulat, atau ring.

## Components

### Buttons
- **Shape:** siku (0px), lebar penuh kolom, tinggi 56px.
- **Primary:** latar `accent`, teks `on-accent`, Barlow Condensed 700 1.5rem kapital, tracking lebar. Satu per layar.
- **Hover / Focus / Active:** kursor pointer di semua yang bisa diklik (gaya dasar di `tokens.css`); hover = garis bawah (yang sudah bergaris bawah menebal); fokus = outline tinta global; ditekan = turun 1px; `aria-disabled` saat proses supaya fokus tidak hilang, label berganti "Masuk…".
- **Tautan/teks:** Barlow 500 `ink` bergaris bawah (offset 4px), tinggi minimal 44px.
- **Ikon:** area 44×44, ikon lucide-react 22px `muted`, hover `ink`; wajib `aria-label`.

- **Biasa:** garis 1px `currentColor`, Barlow 600, tinggi min 48px; mewarisi warna sekitarnya sehingga terbaca di blok terbalik.

### Status & data (`src/shared/ui`)
- **StatusBanner:** ikon + judul Barlow Condensed + penjelasan + aksi; nada info, perhatian, istirahat, bahaya, galat.
- **Badge:** ikon + teks, garis tinta; `strong` = terbalik.
- **DataField:** label lalu nilai 2.25rem + satuan; data kosong berupa kalimat, bukan 0. Field bersebelahan berbagi satu garis.
- **InfoTip:** nama awam + "?" (target 44px) yang membuka istilah teknis di tempat; Esc menutup.
- **Panel:** bidang data bergaris; panel berurutan berbagi garis, tidak disarangkan.

### Navigation (`src/widgets/app-shell`)
- Bilah bawah di HP, kolom kiri ≥1024px; empat tujuan ikon + teks. Aktif = blok tinta terbalik + `aria-current`.

### Inputs / Fields
- **Style:** bingkai `rule` 1px di atas latar `field`; label kapital `muted`, input transparan Barlow Condensed 600 1.5rem, tinggi 44px.
- **Focus:** outline tinta 2px di dalam batas field (bukan pada input).
- **Error:** teks `danger` kecil di bawah nilai, terhubung `aria-describedby`; galat global = ikon `AlertTriangle` + teks `danger` di region `aria-live`.

- **ChoiceField:** radio/checkbox asli browser sebagai baris bergaris grid ≥48 px; terpilih = tinta terbalik + tanda kontrol. Opsi "Menyusul" nonaktif.
- **SelectField:** `<select>` asli dengan label dan bidang yang sama seperti TextField.
- **FormActions:** galat umum tepat di atas tombol oranye, lalu "Batal".

## Do's and Don'ts

### Do:
- **Do** ambil warna dan font hanya dari token di `src/_app/styles/tokens.css` (utilitas Tailwind `bg-ground`, `text-ink`, `border-rule`, `font-data`, dst.).
- **Do** sertakan teks + ikon untuk setiap status keselamatan, kepatuhan, dan zona HR.
- **Do** pakai ikon dari `lucide-react`.
- **Do** jaga target sentuh ≥44px dan kontras teks ≥4,5:1, garis ≥3:1, di terang dan gelap.

### Don't:
- **Don't** menulis hex di komponen (ESLint menolaknya); tambahkan token dulu.
- **Don't** pakai kartu, bayangan, sudut membulat, atau aksen kedua.
- **Don't** pakai oranye selain untuk aksi utama.
- **Don't** menyampaikan level keselamatan, kepatuhan, atau zona HR dengan warna saja.
- **Don't** membuat ring progres atau grid kartu metrik ala app fitness.
