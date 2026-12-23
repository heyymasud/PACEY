import { apiFetch } from "@/shared/api";

/** `dikonfirmasi` = menjawab "Ya" pada pertanyaan coach tanpa memilih gejalanya. */
export type Symptom = "nyeri_dada" | "pingsan" | "jantung_tidak_teratur" | "sesak" | "dikonfirmasi";

export const reportRedFlag = (symptoms: Symptom[]) => apiFetch<{ locked: "bendera_merah" }>("/api/safety/red-flag", { method: "POST", body: { symptoms } });
