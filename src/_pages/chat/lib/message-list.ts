import type { ChatCard, MessagePage } from "../model/types";

/** Selama ini jawaban masih mungkin datang; lebih lama dari batas waktu AI di server. */
const REPLY_WINDOW_MS = 90_000;

/** Halaman terbaru menggantikan yang sama; yang lebih lama dan sudah dimuat tetap ada. */
export function mergeLatest(known: MessagePage | null, latest: MessagePage): MessagePage {
  const first = latest.messages[0];
  const older = first ? (known?.messages ?? []).filter(({ id }) => Number(id) < Number(first.id)) : [];
  return { ...latest, messages: [...older, ...latest.messages], hasMore: older.length > 0 && known ? known.hasMore : latest.hasMore };
}

/** Kartu bisa berada di halaman lama yang tidak ikut dimuat ulang. */
export const setCardStatus = (page: MessagePage, cardId: string, status: ChatCard["status"]): MessagePage => ({
  ...page, messages: page.messages.map((message) => ({ ...message, cards: message.cards.map((card) => (card.id === cardId ? { ...card, status } : card)) })),
});

/** Pertanyaan terakhir masih dikerjakan server, mis. setelah koneksi putus atau pindah layar. */
export function isAwaitingReply({ messages }: MessagePage, now: number): boolean {
  const last = messages.at(-1);
  return last?.role === "user" && last.kind === "biasa" && now - Date.parse(last.createdAt) < REPLY_WINDOW_MS;
}

/** Koneksi putus sebelum event terakhir: nasib pesan dibaca dari server. `lastId` = pesan terakhir sebelum mengirim. */
export function findOutcome(lastId: string | undefined, { messages }: MessagePage): "tidak_tersimpan" | "bendera_merah" | "tersimpan" {
  const fresh = messages.filter(({ id }) => Number(id) > Number(lastId ?? 0));
  if (fresh.some(({ kind }) => kind === "bendera_merah")) return "bendera_merah";
  return fresh.length > 0 ? "tersimpan" : "tidak_tersimpan";
}
