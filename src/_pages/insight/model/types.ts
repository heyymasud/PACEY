import type { Label } from "@/entities/assessment";
import type { RideHr, Session, SessionKind, SessionShape } from "@/entities/training-day";
import type { Rating } from "@/features/rate-coach";

export type Rpe = "ringan" | "pas" | "berat" | "sangat_berat";

/** `pct` = bagian dari waktu yang detaknya terekam. `bpm` null = batasnya tidak tersimpan. */
export type ZoneTime = { minutes: number; pct: number; bpm: { from: number | null; to: number | null } | null };

/** Jawaban GET /api/insights/:id. */
export type Insight = {
  id: string;
  intervalsId: string;
  date: string;
  /** Jam lokal, "06:05". */
  startTime: string;
  /** null = ride sebelum akun terhubung: tidak menunggu ulasan coach. */
  status: "pending" | "ai_ok" | "fallback" | null;
  /** null = ride bebas. `soFar` = harinya belum selesai dan waktunya belum terpenuhi. */
  assessment: { label: Label; kind: SessionKind; planMin: number; riddenMin: number; zonePct: number | null; hard: boolean; zoneTarget: number | null; soFar: boolean } | null;
  text: { assessment: string; good: string; improve: string; comparison: string | null };
  limitations: string[];
  notes: string[];
  ride: { minutes: number; km: number | null; load: number | null; zones: ZoneTime[] | null; rpe: Rpe | null; kmh: number | null; /** null = belum ada, atau detaknya tidak bisa dipercaya. */ hr: RideHr | null };
  dayRides: number;
  fueling: { medical: boolean; carbs: { gPerHour: number; isMaximum: boolean; totalG: number } | null; recoveryIdeas: string[] };
  /** Sesi berat berikutnya yang diganti santai karena ride ini; null = jadwal tidak berubah. */
  programChange: { date: string; from: SessionShape; to: SessionShape } | null;
  rating: Rating | null;
  nextSession: (Pick<Session, "id" | "date" | "kind" | "durationMin" | "blocks" | "zoneTarget"> & { rideTime: string }) | null;
};
