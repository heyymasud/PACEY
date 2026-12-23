import type { SessionFueling } from "@/entities/fuel-item";
import type { Session, SessionKind } from "@/entities/training-day";

export type ReplaceReason = "capek" | "waktu" | "nyeri";
type SessionShape = { kind: SessionKind; durationMin: number };
/** Usulan pengganti; program baru berubah setelah disetujui (FR-PRG-07). */
export type ReplaceCard = { id: string; payload: { from: SessionShape; to: SessionShape & { explanation: string } } };
export type MoveOption = { date: string; swapKind: SessionKind | null };

/** Jawaban GET /api/sessions/:id. */
export type SessionDetail = {
  session: Session;
  hrEstimated: boolean;
  /** null = hari istirahat. */
  fueling: SessionFueling | null;
  canChange: boolean;
  moveOptions: MoveOption[];
  card: ReplaceCard | null;
};
export type Decision = { status: "accepted"; sessionId: string } | { status: "rejected" | "invalid" };
