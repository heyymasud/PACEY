/** Draf pemilik versi "1" (disetujui 2026-12-22, belum ditinjau dokter — OQ-09). Teks berubah → naikkan versi di sini dan di server/rules/screening.ts. */
export const SCREENING_VERSION = "1";

export const QUESTIONS = [
  { key: "jantung_tekanan_darah", text: "Apakah kamu punya penyakit jantung atau tekanan darah tinggi?" },
  { key: "nyeri_dada", text: "Apakah kamu pernah merasakan nyeri dada?" },
  { key: "pusing_pingsan", text: "Apakah kamu pernah pusing sampai hilang keseimbangan, atau pingsan?" },
  { key: "kronis_obat", text: "Apakah kamu punya penyakit kronis lain, atau rutin minum obat?" },
  { key: "cedera_tulang_sendi", text: "Apakah kamu punya cedera tulang atau sendi?" },
  { key: "larangan_dokter", text: "Apakah dokter pernah melarang atau membatasi olahragamu?" },
] as const;
