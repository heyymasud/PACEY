# Kebijakan Privasi PACEY (draf lama, tidak berlaku)

> **Kebijakan yang berlaku ada di https://pacey.web.id/privasi.** Draf di bawah sudah digantikan sejak 22 Desember 2026.
> The privacy policy in force is at https://pacey.web.id/privasi. The draft below is superseded.

Berlaku: 21 Desember 2026 · Versi awal (akan diperbarui sebelum PACEY dibuka untuk pengguna undangan)

PACEY adalah pelatih sepeda pribadi berbasis AI. Saat ini PACEY dipakai oleh pemiliknya sendiri; nanti dibuka untuk sekelompok kecil pengguna yang diundang.

## Data yang kami ambil

Hanya lewat API resmi intervals.icu, dengan izin (scope) yang Anda setujui saat menghubungkan akun:

- **Aktivitas** (`ACTIVITY:READ`): ride, durasi, jarak, detak jantung, power, dan data stream lainnya.
- **Wellness** (`WELLNESS:READ`): berat badan, HR istirahat, HRV, tidur, dan catatan harian.
- **Pengaturan** (`SETTINGS:READ`, `SETTINGS:WRITE`): zona HR/power dan FTP. PACEY hanya **menulis** zona baru ke intervals.icu setelah Anda menyetujuinya.

PACEY juga menyimpan yang Anda masukkan langsung: profil, tujuan latihan, rasa ride, dan percakapan dengan coach.

## Untuk apa data dipakai

- Menyusun dan menyesuaikan program latihan, menilai kepatuhan, dan memberi saran fueling.
- Menjelaskan alasan setiap saran lewat coach AI.

Data **tidak dijual**, tidak dipakai untuk iklan, dan tidak dibagikan ke pihak lain selain yang disebut di bawah.

## Pemrosesan AI eksternal dan transfer data

Untuk menjawab dan menjelaskan, PACEY mengirim ringkasan data latihan dan isi percakapan ke **penyedia model AI eksternal**, yang servernya bisa berada di luar Indonesia. Selama tahap awal (hanya pemilik), PACEY dapat memakai model AI gratis yang penyedianya **mungkin memakai data tersebut untuk melatih model**. Sebelum dibuka untuk pengguna lain, PACEY wajib beralih ke layanan AI berbayar yang ketentuannya **tidak melatih model dari data pengguna**. Data yang dikirim dibatasi pada yang dibutuhkan untuk jawaban itu.

## Penyimpanan dan keamanan

- Data disimpan di server PACEY (database PostgreSQL) dengan isolasi per pengguna.
- Token akses intervals.icu disimpan terenkripsi (AES-256-GCM).
- Semua koneksi memakai HTTPS.

## Retensi

- Data disimpan selama akun aktif.
- Isi chat mentah lebih dari 12 bulan dihapus setelah diringkas menjadi memori coach.
- Saat Anda memutus koneksi atau menghapus akun, **semua data Anda dihapus paling lama 30 hari**.

## Hak Anda

Anda bisa meminta salinan data, koreksi, atau penghapusan kapan saja. Anda juga bisa mencabut akses PACEY dari pengaturan aplikasi di intervals.icu.

## Kontak

Buka issue di https://github.com/heyymasud/PACEY/issues atau hubungi pemilik PACEY langsung.

---

## Summary (English)

PACEY is a personal AI cycling coach, currently used by its owner and later by a small invited group. It reads activities, wellness and sport settings from intervals.icu via the official API with the scopes you grant, and writes HR/power zones back only after you approve them. Training summaries and chat messages are sent to an external AI model provider (servers may be outside Indonesia). During the current owner-only stage this may be a free model whose provider may train on that data; before any other user is admitted, PACEY will switch to a paid provider whose terms forbid training on user data. Data is never sold or used for ads. Access tokens are encrypted at rest; all traffic uses HTTPS. Data is kept while the account is active; raw chat older than 12 months is deleted after summarisation; disconnecting or deleting the account removes all data within 30 days. Contact: https://github.com/heyymasud/PACEY/issues.
