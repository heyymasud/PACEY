import type { Label } from "@/entities/assessment";
import type { OwnedBike } from "@/entities/athlete";
import type { RideHr, Session, SessionKind, SessionShape } from "@/entities/training-day";
import type { Rating } from "@/features/rate-coach";

export type Rpe = "ringan" | "pas" | "berat" | "sangat_berat";

/** `pct` = bagian dari waktu yang detaknya terekam. `bpm` null = batasnya tidak tersimpan. */
export type ZoneTime = { minutes: number; pct: number; bpm: { from: number | null; to: number | null } | null };

export type HeavyCause = "tanjakan" | "teman" | "semangat" | "capek";
export type Reason = { label: string; value: string; note: string | null; state: "cukup" | "kurang" | "kosong" };
export type DetailSection = { title: string; lead: string | null; rows: { label: string; value: string; note: string | null }[]; /** Bagian santai tiap ride, 0–100; yang pertama ride ini. */ bars: { label: string; pct: number }[] };

/** Jawaban GET /api/insights/:id. */
export type Insight = {
  id: string;
  intervalsId: string;
  date: string;
  /** Jam lokal, "06:05". */
  startTime: string;
  /** null = ride bebas. `soFar` = harinya belum selesai dan waktunya belum terpenuhi. `timeOnly` = detaknya tidak bisa dinilai. */
  assessment: { label: Label; kind: SessionKind; planMin: number; riddenMin: number; hard: boolean; zoneTarget: number | null; soFar: boolean; timeOnly: boolean } | null;
  text: { assessment: string; good: string; improve: string };
  /** Kosong untuk ride bebas dan hari yang belum lewat. */
  reasons: Reason[];
  details: DetailSection[];
  /** Bagian terpanjang di atas zona santai, dalam menit mulai 1. */
  marker: { from: number; to: number } | null;
  limitations: string[];
  notes: string[];
  ride: { minutes: number; km: number | null; load: number | null; zones: ZoneTime[] | null; rpe: Rpe | null; kmh: number | null; /** null = belum ada, atau detaknya tidak bisa dipercaya. */ hr: RideHr | null; cause: HeavyCause | null; canAskCause: boolean; bikeId: string | null };
  bikes: OwnedBike[];
  dayRides: number;
  fueling: { medical: boolean; carbs: { gPerHour: number; isMaximum: boolean; totalG: number } | null; recoveryIdeas: string[] };
  /** Sesi berat berikutnya yang diganti santai karena ride ini; null = jadwal tidak berubah. */
  programChange: { date: string; from: SessionShape; to: SessionShape } | null;
  rating: Rating | null;
  nextSession: (Pick<Session, "id" | "date" | "kind" | "durationMin" | "blocks" | "zoneTarget"> & { rideTime: string }) | null;
};
