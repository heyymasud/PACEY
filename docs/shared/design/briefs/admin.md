---
title: Brief layar — Admin (`/admin`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Admin (`/admin`) — PACEY

> 2026-12-26: formulir, konfirmasi, dan kabar yang di sini disebut "di tempat" digantikan lembar, dialog, dan toast. Lihat [interaksi-mobile](interaksi-mobile.md).

Task: R1-06, R1-07 (FR-ADM-01, FR-ADM-02, FR-ADM-06, BR-ADM-01, BR-ADM-02, BR-ADM-05, AC-ADM-02, AC-ADM-03). Mode: **Operate**. Visual: DESIGN.md, di dalam `AppShell`.

## 1. Tugas
- Hanya pemilik. Dibuka sesekali untuk mengundang teman atau menonaktifkan akun. Dicapai dari baris "Admin" di Pengaturan yang hanya tampil untuk admin; pengguna lain diarahkan ke beranda.

## 2. Isi
- **Undang teman**: satu kalimat ("Satu tautan untuk satu orang, berlaku 7 hari.") dan tombol utama **Buat tautan**. Sesudahnya tautan tampil utuh dengan tombol **Salin**. Tautan hanya tampil sekali.
- **Pengguna**: daftar email, tanggal bergabung, status (Aktif / Nonaktif / Sedang dihapus; ikon + teks), dan tombol **Nonaktifkan** atau **Aktifkan**. Akun admin sendiri tanpa tombol.
- Kalimat penutup: "Data latihan, kesehatan, dan obrolan mereka tidak bisa dilihat dari sini."

## 3. State
| State | Perilaku |
|---|---|
| Nonaktifkan | Konfirmasi di tempat: "{email} langsung keluar dan tidak bisa masuk. Pengambilan datanya berhenti; datanya tetap tersimpan." → **Nonaktifkan** / Batal |
| Aktifkan | Langsung, tanpa konfirmasi |
| Belum ada teman | "Belum ada pengguna lain." |
| Salin gagal | Tautan tetap terpilih supaya bisa disalin manual |
| Memuat / gagal | Sama dengan layar lain (`LoadError`) |

## 4. Batasan
- Tidak ada data kesehatan, jumlah ride, atau waktu terakhir aktif. Tidak ada hapus akun orang lain dari sini.
- Email panjang patah baris; 320 px, teks 200%, terang dan gelap.
