---
title: Brief layar — Login (`/masuk`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-21
---

> 2026-12-24 (Tahap 7 Grafit): ditambah dial contoh sesi (disembunyikan di layar pendek) dan satu kalimat manfaat: "Program mingguan dari ride dan jadwalmu, lebih ringan saat badanmu lelah."

# Brief: Login (`/masuk`) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: S0-06 (FR-ONB-01). Mode: **Operate**. Bergantung pada S0-12 (DESIGN.md + `tokens.css`): tampilan memakai arah visual itu; brief ini hanya menetapkan isi, perilaku, dan state.

## 1. Job & audiens
- R0: hanya pemilik; R1: teman yang akunnya dibuat lewat undangan. Tidak ada pendaftaran publik.
- Datang dari: membuka PWA pertama kali, sesi habis (>30 hari tidak dipakai), atau tautan notifikasi saat belum login.
- Situasi: sering di HP, pagi sebelum gowes atau setelah ride. Ingin cepat masuk lalu kembali ke tujuan semula.

## 2. Hasil & bukti
- Tugas tunggal: masuk dengan email + kata sandi → diarahkan ke `next` (halaman yang tadi dibuka, hanya path internal) atau `ROUTES.today`. Bila onboarding belum selesai → onboarding (S2).
- Sukses = satu layar, dua field, satu tombol; tanpa distraksi.
- Identitas: nama **PACEY** + satu kalimat peran ("Pelatih sepeda yang menjelaskan kenapa."). Tanpa klaim, testimoni, atau angka.

## 3. Arah
- Bentuk: satu kolom terpusat; di desktop tetap kolom sempit (bukan halaman marketing).
- Visual mengikuti DESIGN.md (S0-12); tidak ada warna/tipografi tertanam.

## 4. Lingkup & batas
- Termasuk: form login, pesan error, state memuat, tautan "Lupa kata sandi?".
- **Tidak** termasuk: daftar akun, login sosial, "ingat saya", reset sandi via email (keputusan pemilik: tanpa layanan email; reset oleh pemilik lewat skrip).
- Halaman undangan `/undangan/:code` adalah layar R1 terpisah.

## 5. State
| State | Perilaku |
|---|---|
| Awal | Fokus otomatis ke email hanya di desktop (di HP tidak membuka keyboard otomatis) |
| Memuat | Tombol nonaktif + teks "Masuk…"; field tetap terlihat |
| Kredensial salah | "Email atau kata sandi salah." di atas tombol (`role="alert"`), field sandi dikosongkan, email tetap |
| Terlalu sering (429) | "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." |
| Server/jaringan gagal | "Tidak bisa terhubung. Periksa koneksi lalu coba lagi." |
| Sudah login | Membuka `/masuk` langsung diarahkan ke `ROUTES.today` |
| Lupa kata sandi | Tautan membuka teks bantuan di tempat: "Hubungi pemilik PACEY untuk mengatur ulang kata sandi." |

## 6. Interaksi & tata letak
- Urutan: nama PACEY → kalimat peran → Email → Kata sandi (tombol tampil/sembunyikan, ikon + label aksesibel) → tombol **Masuk** → "Lupa kata sandi?".
- `autocomplete="email"` / `"current-password"`, `type="email"`, `inputmode="email"`; Enter mengirim form. Mendukung pengelola sandi.
- Validasi klien minimal: field kosong → pesan per field; selebihnya server.
- Target sentuh ≥44 px; kontras AA; label selalu terlihat (bukan placeholder saja); terbaca di bawah sinar matahari.
- Lebar 375 px tanpa gulir horizontal; keyboard HP tidak menutupi tombol.

## 7. Batasan & keputusan
- Sesi: 30 hari, diperpanjang saat dipakai (keputusan pemilik) → `session.expiresIn` 30 hari, `updateAge` 1 hari di better-auth.
- Teks Bahasa Indonesia; rute dari `ROUTES`; slice `_pages/login` + `features` untuk form bila perlu (Pedoman FSD § 4).
- Parameter `next` hanya diterima bila diawali `/` dan bukan `//` (cegah open redirect).
- Terbuka: tidak ada.
