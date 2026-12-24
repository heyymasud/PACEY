import type { ChatCard, Message, MessagePage } from "../model/types";

/** Selama ini jawaban masih mungkin datang; lebih lama dari batas waktu AI di server. */
const REPLY_WINDOW_MS = 90_000;

/** Halaman terbaru menggantikan yang sama; yang lebih lama dan sudah dimuat tetap ada, kecuali tidak ada pesan yang sama: di antaranya ada celah, atau riwayatnya milik akun lain. */
export function mergeLatest(known: MessagePage | null, latest: MessagePage): MessagePage {
  const first = latest.messages[0];
  const loaded = known?.messages ?? [];
  const isJoined = first && loaded.some(({ id }) => latest.messages.some((message) => message.id === id));
  const older = isJoined ? loaded.filter(({ id }) => Number(id) < Number(first.id)) : [];
  return { ...latest, messages: [...older, ...latest.messages], hasMore: older.length > 0 && known ? known.hasMore : latest.hasMore };
}

/** Kartu bisa berada di halaman lama yang tidak ikut dimuat ulang. */
export const setCardStatus = (page: MessagePage, cardId: string, status: ChatCard["status"]): MessagePage => ({
  ...page, messages: page.messages.map((message) => ({ ...message, cards: message.cards.map((card) => (card.id === cardId ? { ...card, status } : card)) })),
});

/** Pertanyaan terakhir yang masih dikerjakan server, mis. setelah pindah layar. */
export function findAwaited({ messages }: MessagePage, now: number): Message | null {
  const last = messages.at(-1);
  return last?.role === "user" && last.kind === "biasa" && now - Date.parse(last.createdAt) < REPLY_WINDOW_MS ? last : null;
}

/** Permintaan yang putus bisa saja baru disimpan server sesaat kemudian. */
const SAVE_GRACE_MS = 3_000;

type Recovery = { /** null = server belum bisa dihubungi. */ latest: MessagePage | null; /** Pesan terakhir sebelum mengirim. */ lastId: string | undefined; waitedMs: number; /** Pesannya pernah terbukti sampai di server. */ wasSaved: boolean };

/** Koneksi putus sebelum event terakhir: nasib pesan dibaca dari server. "hilang" = tidak terjawab, jadi server menghapusnya. */
export function decideRecovery({ latest, lastId, waitedMs, wasSaved }: Recovery): "menunggu" | "terjawab" | "bendera_merah" | "hilang" | "tidak_diketahui" {
  const isTimeUp = waitedMs >= REPLY_WINDOW_MS;
  if (!latest) return isTimeUp ? "tidak_diketahui" : "menunggu";
  const fresh = latest.messages.filter(({ id }) => Number(id) > Number(lastId ?? 0));
  if (fresh.some(({ kind }) => kind === "bendera_merah")) return "bendera_merah";
  if (fresh.some(({ role }) => role === "assistant")) return "terjawab";
  if (fresh.length === 0) return wasSaved || waitedMs >= SAVE_GRACE_MS ? "hilang" : "menunggu";
  return isTimeUp ? "tidak_diketahui" : "menunggu";
}
