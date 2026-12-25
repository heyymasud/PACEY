---
title: Pilihan model AI berbayar untuk R1 (R1-02)
domain: shared
type: plan
status: ditunda pemilik 2026-12-25
---

# Pilihan model AI berbayar (R1-02)

**Keputusan pemilik 2026-12-25:** "tidak perlu berbayar dulu". Model gratis tetap dipakai. Akibatnya NFR-PRV-01 belum terpenuhi (sejak R1 model wajib berbayar dan tidak melatih dari data pengguna), jadi R1-02c tetap terbuka sebagai gerbang sebelum teman diundang, kecuali pemilik mengubah syarat itu di PRD.

Syarat (NFR-PRV-01, NFR-CST-01): berbayar, penyedia tidak melatih model dari data pengguna, biaya paling banyak $2 per pengguna per bulan, dan lolos `npm run ai-smoke`. Harga dan ketentuan dibaca dari halaman resmi pada 2026-12-25; cek lagi saat mendaftar.

| Pilihan | Harga per 1 juta token (masuk / keluar) | Dipakai melatih? | Disimpan berapa lama | Catatan |
|---|---|---|---|---|
| **Groq, `openai/gpt-oss-120b`** | [$0,33 / $0,71](https://console.groq.com/docs/model/openai/gpt-oss-120b) | [Tidak](https://console.groq.com/docs/legal/services-agreement) (§ 4.2) | [Tidak disimpan secara bawaan](https://console.groq.com/docs/your-data); log gangguan atau penyalahgunaan sampai 30 hari, bisa dimatikan dengan Zero Data Retention | Model pertama yang sudah dipakai sekarang |
| OpenAI, `gpt-6-luna` | [$0,10 / $0,50](https://developers.openai.com/api/docs/pricing) | [Tidak](https://developers.openai.com/api/docs/guides/your-data) | Sampai 30 hari | Belum pernah diuji di PACEY |
| Anthropic, Claude Haiku 5.5 | [$0,10 / $0,50](https://platform.claude.com/docs/en/about-claude/pricing) | [Tidak](https://www.anthropic.com/legal/commercial-terms) | Belum dipastikan | Belum pernah diuji di PACEY |
| Google Gemini berbayar | Belum dipastikan | [Tidak](https://aistudio.google.com/docs/terms) | "Waktu terbatas" | Ketentuannya melarang nasihat medis dan aplikasi untuk konsumen; tidak disarankan |

## Perkiraan biaya

Anggapan, bukan hasil ukur: satu pesan Coach ±6.000 token masuk dan ±500 keluar, 20 pesan sehari selama 30 hari (kuota penuh). Program dan ulasan ride jauh lebih kecil.

| Pilihan | Pengguna dengan kuota penuh | 5 pesan sehari |
|---|---|---|
| Groq | ±$1,40 per bulan | ±$0,35 |
| OpenAI atau Anthropic | ±$0,51 per bulan | ±$0,13 |

## Saran

**Groq berbayar dengan Zero Data Retention.** Modelnya sama dengan yang sudah berjalan, jadi instruksi dan pemeriksanya sudah terbukti cocok, dan data tidak disimpan. Harganya lebih mahal per token, tetapi masih di bawah anggaran.

## Langkah setelah dipilih

1. Pemilik mengaktifkan pembayaran di penyedia, menyalakan Zero Data Retention (Groq: Settings → Data Controls), dan memasukkan kuncinya sendiri di dashboard 9Router (`docker/vps-setup.md` langkah 14). Kunci tidak dikirim lewat chat.
2. Buat combo baru `pacey-r1` yang **hanya** berisi model berbayar itu. Tanpa cadangan gratis: cadangan gratis boleh memakai data untuk pelatihan. Bila AI mati, PACEY memakai kalimat bawaan.
3. `npm run ai-smoke -- pacey-r1` harus lolos.
4. Migrasi kecil: `ai.model.program`, `ai.model.insight`, `ai.model.chat`, `ai.model.summary` → `pacey-r1`, dan `ai.price_per_mtok` diisi dengan nama model persis seperti yang tercatat di `ai_call.model`.
5. Perbarui bagian AI di `/privasi` (hapus kalimat paket gratis) dan naikkan `POLICY_VERSION`, sehingga semua orang menyetujui isi yang baru.
