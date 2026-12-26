---
title: Brief layar — Persetujuan privasi (`/persetujuan`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Persetujuan privasi (`/persetujuan`) — PACEY

> **Susunan layar diganti 2026-12-26** oleh [komposisi-premium](komposisi-premium.md): kepala layar, tab, urutan isi, dan jumlah kartu. Aturan isi, keselamatan, dan teks di brief ini tetap berlaku.

Task: R1-03 (FR-ONB-14, NFR-PRV-01). Mode: **Read** lalu satu keputusan. Visual: DESIGN.md.

## 1. Tugas
- Muncul sekali setelah akun dibuat, sebelum onboarding. Muncul lagi hanya bila isi kebijakan berubah penting (versi baru), juga untuk pemilik dan pengguna lama.
- Selama belum setuju, layar lain mengarah ke sini dan API menolak menyimpan data.

## 2. Isi
- Judul "Sebelum mulai". Panel "Yang perlu kamu tahu", empat baris: data yang dibaca; AI di luar negeri; tidak dijual dan tidak terlihat pengguna lain, termasuk admin; bisa dihapus kapan saja.
- Tautan "Baca kebijakan privasi lengkap" (tab baru).
- Dua kotak centang, keduanya kosong di awal:
  1. "Saya setuju PACEY menyimpan dan mengolah data latihan dan kesehatan saya."
  2. "Saya setuju data itu dikirim ke penyedia AI di luar Indonesia untuk menyusun program, ulasan, dan jawaban coach."
- Tombol **Setuju dan lanjut**. Di bawahnya "Keluar" dan "Tidak setuju? Akunmu bisa dihapus." yang membuka penghapusan akun (sama dengan Pengaturan).

## 3. State
| State | Perilaku |
|---|---|
| Belum lengkap | Tombol tetap bisa ditekan; pesan "Centang keduanya untuk lanjut." dan fokus ke kotak yang kosong |
| Menyimpan / gagal | "Menyimpan…" / pesan galat, centang tetap |
| Versi berubah saat halaman terbuka | Halaman dimuat ulang dengan isi baru |

## 4. Batasan
- Tanpa kotak yang sudah tercentang, tanpa persetujuan tersirat. Yang disimpan: pengguna, versi, waktu.
- Teks bagian AI menyebut penyedia akhir setelah model berbayar dipilih (R1-02).

**Tambahan 2026-12-25 (setelah pemilik memilih tetap memakai model gratis):** daftar "Yang perlu kamu tahu" juga menyebut bahwa penyedia AI paket gratis boleh menyimpan data dan memakainya untuk melatih model. Dihapus saat R1-02c selesai.
