import type { Today } from "@/entities/training-day";

type Synced = Pick<Today, "lastSyncAt" | "rides">;
/** `ride` = ride baru masuk; `terbaru` = sudah diambil, tidak ada yang baru; null = worker belum selesai. */
export type SyncResult = "ride" | "terbaru" | null;

/** Dibaca dari datanya, bukan dari lamanya menunggu. */
export function readSyncResult(before: Synced, after: Synced): SyncResult {
  const known = new Set(before.rides.map(({ id }) => id));
  if (after.rides.some(({ id }) => !known.has(id))) return "ride";
  return after.lastSyncAt !== before.lastSyncAt ? "terbaru" : null;
}
