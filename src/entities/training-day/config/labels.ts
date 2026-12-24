import type { SessionKind, Week } from "../model/types";

export const SESSION_LABELS: Record<SessionKind, string> = {
  istirahat: "Istirahat",
  pemulihan: "Pemulihan",
  endurance: "Endurance santai",
  ride_panjang: "Ride panjang",
  tempo: "Tempo",
  interval: "Interval",
};

/** Nama awam Zona 1–5, berurutan. */
export const ZONE_NAMES = ["Sangat santai", "Santai", "Sedang", "Berat", "Sangat berat"] as const;

const PHASE_LABELS: Record<Week["phase"], string> = { kalibrasi: "Minggu kenalan", fondasi: "Fase fondasi", bangun: "Fase bangun" };

export const phaseLabel = (week: Pick<Week, "phase" | "recovery">) => (week.recovery ? "Minggu pemulihan" : PHASE_LABELS[week.phase]);
