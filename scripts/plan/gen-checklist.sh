#!/usr/bin/env bash
# Usage: gen-checklist.sh <sprint-plan.md> > sprint-checklist.md
export LC_ALL=C.UTF-8
cat <<'HDR'
---
title: Sprint Checklist — AI Cycling Coach
domain: shared
type: plan
---

# Sprint Checklist — AI Cycling Coach

Tracker harian untuk [sprint-plan.md](sprint-plan.md) (rencana, jarang diubah). Baris di bawah dibangkitkan otomatis dari tabel task sprint plan dengan `bash scripts/plan/gen-checklist.sh docs/shared/plan/sprint-plan.md`; bila sprint plan direvisi, bangkitkan ulang lalu salin status & bukti yang sudah ada.

Legenda status: `[ ]` belum mulai · `[~]` sedang dikerjakan · `[x]` SELESAI (semua gerbang lolos) · `[!]` terblokir

**Perintah gerbang** (semua wajib exit 0 sebelum task boleh `[x]`):

| Gerbang | Perintah |
|---|---|
| build | TBD — diisi di S0-03 (rencana: `npm run build`) |
| typecheck | TBD — diisi di S0-03 (rencana: `npm run typecheck` = `tsc --noEmit`) |
| lint | TBD — diisi di S0-10 (rencana: `npm run lint` = `eslint .`) |
| arsitektur FSD | TBD — diisi di S0-10 (rencana: `npm run lint:fsd` = `steiger ./src`) |
| test | TBD — diisi di S0-03 (rencana: `npm test` = `vitest run`) |

**Aturan (berlaku untuk siapa pun yang mengerjakan, manusia atau AI):**

1. Task pindah ke `[x]` **hanya** bila semua gerbang Definition of Done (sprint plan § 3.2) lolos dan kolom `evidence:` terisi. Tidak pernah hanya karena "kode sudah ditulis".
2. `evidence:` wajib untuk `[x]`: ganti `—` dengan perintah yang dijalankan + ringkasan hasilnya, serta AC yang diverifikasi dan caranya (uji otomatis atau skenario yang dijalankan).
3. Gerbang gagal → tandai `[!]` dengan alasan. Jangan tandai selesai.
4. Dilarang melonggarkan gerbang: `.skip`/`.only`, mematikan aturan lint, `--no-verify`, `@ts-ignore`/`@ts-expect-error` baru, melebarkan tipe ke `any`.
5. Tidak ada error baru dan tidak ada warning baru dibanding sebelum task.
6. Task hanya boleh dimulai bila semua task di "bergantung pada" (lihat sprint plan) sudah `[x]`; task UI butuh brief `/impeccable shape` yang disetujui.
7. Sejak S0-10 selesai: `/code-audit <path yang diubah>` wajib 0 CRITICAL dan 0 WARNING (WARNING tersisa hanya dengan alasan di `evidence:` yang disetujui pemilik). Task UI: `/impeccable audit` tanpa temuan kritis. Akhir sprint: `/code-audit --full` tanpa CRITICAL.
HDR
awk -F'|' '
  /^### / { h=$0; sub(/^### /,"",h); next }
  /^\*\*R1-[A-D] / { if (h != last) { printf "\n## %s\n", h; last=h }; sub_h=$0; gsub(/\*\*/,"",sub_h); printf "\n### %s\n", sub_h; next }
  /^\| (S[0-9]|UJ|R1)-[0-9]+ \|/ {
    if (h != last) { printf "\n## %s\n", h; last=h }
    id=$2; desc=$3; refs=$4; gsub(/^ +| +$/,"",id); gsub(/^ +| +$/,"",desc); gsub(/^ +| +$/,"",refs)
    printf "- [ ] **%s** %s — refs: %s — evidence: —\n", id, desc, refs
  }' "$1"
