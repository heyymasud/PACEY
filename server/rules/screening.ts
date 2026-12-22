// Penilaian skrining kesehatan (BR-SAF-08, BR-FUE-06). Draf versi "1"; teks dan pengelompokan ditinjau dokter sebelum R1 (OQ-09).
export const SCREENING_VERSION = "1";
export const SCREENING_QUESTIONS = ["jantung_tekanan_darah", "nyeri_dada", "pusing_pingsan", "kronis_obat", "cedera_tulang_sendi", "larangan_dokter"] as const;
export type ScreeningAnswers = Record<(typeof SCREENING_QUESTIONS)[number], boolean>;

export function evaluateScreening(answers: ScreeningAnswers): { result: "aman" | "berisiko"; hasMedicalCondition: boolean } {
  return {
    result: SCREENING_QUESTIONS.some((question) => answers[question]) ? "berisiko" : "aman",
    hasMedicalCondition: answers.jantung_tekanan_darah || answers.kronis_obat,
  };
}
