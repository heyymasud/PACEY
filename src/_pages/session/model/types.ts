import type { SessionFueling } from "@/entities/fuel-item";
import type { Session, SessionKind, SessionShape, WeatherCard } from "@/entities/training-day";
import type { WeatherView } from "@/entities/weather";

export type ReplaceReason = "capek" | "waktu" | "nyeri";
/** Usulan pengganti; program baru berubah setelah disetujui (FR-PRG-07). */
export type ReplaceCard = { id: string; payload: { from: SessionShape; to: SessionShape & { explanation: string } } };
export type MoveOption = { date: string; swapKind: SessionKind | null };

/** Jawaban GET /api/sessions/:id. */
export type SessionDetail = {
  session: Session;
  hrEstimated: boolean;
  /** null = hari istirahat. */
  fueling: SessionFueling | null;
  /** null = hari istirahat. */
  weather: WeatherView | null;
  weatherCard: WeatherCard | null;
  canChange: boolean;
  moveOptions: MoveOption[];
  card: ReplaceCard | null;
};
