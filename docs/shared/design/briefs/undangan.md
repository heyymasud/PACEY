---
title: Brief layar — Undangan (`/undangan/:code`)
domain: shared
type: design-brief
status: disetujui pemilik 2026-12-25
---

# Brief: Undangan (`/undangan/:code`) — PACEY

Task: R1-06 (FR-ADM-01, FR-ONB-01, BR-ADM-01, EC-ADM-01, UF-11). Mode: **Operate**. Visual: DESIGN.md, susunan sama dengan `/masuk`.

## 1. Tugas
- Teman pemilik membuka tautan dari WhatsApp di HP, belum kenal PACEY. Satu tugas: membuat akun, lalu langsung masuk ke persetujuan dan onboarding.

## 2. Isi
- Nama PACEY, satu kalimat: "Kamu diundang memakai PACEY, pelatih sepeda yang menjelaskan kenapa."
- **Email** dan **Kata sandi** (minimal 8 huruf, tombol tampilkan) → tombol **Buat akun**. Tidak menanyakan nama.
- "Sudah punya akun? Masuk" dan tautan Kebijakan privasi.

## 3. State
| State | Perilaku |
|---|---|
| Memeriksa tautan | Kerangka diam, formulir belum tampil |
| Tautan sudah dipakai, lewat 7 hari, atau tidak dikenal | "Tautan ini tidak berlaku lagi. Minta tautan baru ke orang yang mengundangmu." + tombol Masuk. Sebabnya tidak dibedakan |
| Isian salah | Pesan per isian; fokus ke isian pertama yang salah |
| Email sudah terdaftar | "Email ini sudah punya akun." + tautan Masuk; undangan tidak terpakai |
| Mengirim | Tombol nonaktif, "Membuat akun…" |
| Gagal jaringan | Isian tetap, pesan galat, bisa diulang |
| Akun jadi tetapi masuk otomatis gagal | Pindah ke `/masuk` |

## 4. Batasan
- Satu tautan = satu akun, juga setelah akun itu dihapus. Tautan yang belum dipakai mati setelah 7 hari (keputusan pemilik 2026-12-25).
- Target ≥44 px, 320 px, teks 200%, terang dan gelap. `autocomplete="email"` / `"new-password"`.
- Tidak termasuk: verifikasi email (tidak ada layanan email), login sosial.
