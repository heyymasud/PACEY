import type { EventDraft } from "@/entities/event";
import type { Session, SessionKind, SessionShape } from "@/entities/training-day";
import type { Rating } from "@/features/rate-coach";

type CardStatus = "pending" | "accepted" | "rejected" | "invalid" | "expired";
/** Kartu usulan yang bisa muncul di chat (FR-CHT-03). */
export type ChatCard = { id: string; status: CardStatus; /** Isi sesi asal, untuk gambarnya; hanya selama usulannya menunggu. */ plan?: Pick<Session, "blocks" | "zoneTarget"> } & (
  | { kind: "geser"; payload: { sessionId: string; from: SessionShape & { date: string }; to: { date: string; swapKind: SessionKind | null } } }
  | { kind: "ganti"; payload: { sessionId: string; from: SessionShape & { date?: string }; to: Pick<Session, "kind" | "durationMin" | "blocks" | "zoneTarget"> & { explanation: string } } }
  | { kind: "event"; payload: EventDraft }
  | { kind: "jeda" | "lanjut"; payload: object }
);
export type RideContext = { id: string; date: string };
export type Message = {
  id: string; role: "user" | "assistant"; kind: "biasa" | "bendera_merah" | /** Mesin aturan menolak permintaannya; tidak dinilai. */ "penolakan"; content: string; health: boolean; createdAt: string;
  ride: RideContext | null; cards: ChatCard[]; rating: Rating | null;
};
/** Jawaban GET /api/chat/messages, terlama dulu. */
export type MessagePage = { locked: "skrining" | "bendera_merah" | null; hasMore: boolean; quota: Quota; messages: Message[] };
/** Kuota pesan hari ini (BR-CHT-03). */
export type Quota = { limit: number; remaining: number };

/** Event dari POST /api/chat. */
export type ChatEvent =
  | { type: "token"; text: string }
  | { type: "card"; card: ChatCard }
  | { type: "memory"; content: string }
  | { type: "red_flag" }
  | { type: "red_flag_check" }
  | { type: "done"; messageId: string; health: boolean }
  | { type: "error"; code: "LIMIT" | "UNAVAILABLE" | "QUOTA"; message: string };
