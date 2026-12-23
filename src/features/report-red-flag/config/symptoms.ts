import type { Symptom } from "../api/report-red-flag";

/** Gejala bendera merah (BR-SAF-03). */
export const SYMPTOMS: { value: Symptom; label: string }[] = [
  { value: "nyeri_dada", label: "Nyeri, tertekan, atau panas di dada" },
  { value: "pingsan", label: "Pingsan atau hampir pingsan" },
  { value: "jantung_tidak_teratur", label: "Jantung berdebar tidak teratur" },
  { value: "sesak", label: "Sesak yang tidak biasa" },
];
