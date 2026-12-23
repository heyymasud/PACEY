import type { Label } from "@/entities/assessment";
import type { SessionKind } from "@/entities/training-day";

export type Rpe = "ringan" | "pas" | "berat" | "sangat_berat";

/** Jawaban GET /api/insights/:id. */
export type Insight = {
  id: string;
  intervalsId: string;
  date: string;
  /** null = ride sebelum akun terhubung: tidak menunggu ulasan coach. */
  status: "pending" | "ai_ok" | "fallback" | null;
  /** null = ride bebas. `soFar` = harinya belum selesai dan waktunya belum terpenuhi. */
  assessment: { label: Label; kind: SessionKind; planMin: number; riddenMin: number; zonePct: number | null; hard: boolean; soFar: boolean } | null;
  text: { assessment: string; good: string; improve: string; comparison: string | null };
  limitations: string[];
  notes: string[];
  ride: { minutes: number; km: number | null; load: number | null; zoneMin: number[] | null; rpe: Rpe | null };
  dayRides: number;
  fueling: { medical: boolean; carbs: { gPerHour: number; isMaximum: boolean; totalG: number } | null; recoveryIdeas: string[] };
  nextSession: { id: string; date: string; kind: SessionKind; durationMin: number } | null;
};
