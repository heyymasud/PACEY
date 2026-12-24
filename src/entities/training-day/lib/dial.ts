import type { Session } from "../model/types";

export type DialArc = { minutes: number; zone: number; isCore: boolean; /** Bagian putaran sebelum busur ini, 0–1. */ start: number; share: number };

/** "Sisanya santai" = Zona 2, sama dengan perkiraan beban di server. */
export const EASY_ZONE = 2;

/** Satu putaran = durasi sesi. Program hanya menyimpan blok inti, jadi sisa menitnya dibagi rata di sekitar blok; letaknya gambaran, bukan jadwal. */
export function dialArcs({ durationMin, blocks, zoneTarget }: Pick<Session, "durationMin" | "blocks" | "zoneTarget">): DialArc[] {
  if (durationMin <= 0) return [];
  if (blocks.length === 0) return [{ minutes: durationMin, zone: zoneTarget ?? EASY_ZONE, isCore: false, start: 0, share: 1 }];
  const easyMin = Math.max(0, durationMin - blocks.reduce((sum, { minutes }) => sum + minutes, 0)) / (blocks.length + 1);
  const easy = { minutes: easyMin, zone: EASY_ZONE, isCore: false };
  let elapsed = 0;
  return [easy, ...blocks.flatMap((block) => [{ ...block, isCore: true }, easy])].map((part) => {
    const arc = { ...part, start: elapsed / durationMin, share: part.minutes / durationMin };
    elapsed += part.minutes;
    return arc;
  });
}
