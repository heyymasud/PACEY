// Usulan zona HR dari HR maksimum baru (FR-DAT-06; arsitektur § 3.3g): murni, tanpa I/O. Ambang T3 diteruskan pemanggil.
import type { HrQuality } from "./hr-summary";

/** `zones` = batas atas tiap zona, bpm. */
export type HrSettings = { maxHr: number; zones: number[] };
export type HrPeak = { maxBpm: number | null; quality: HrQuality; /** MTB atau gravel dengan sensor pergelangan (BR-INS-05). */ isUnreliable: boolean };

/** null = tidak ada yang perlu diusulkan. Batas zona diskalakan sebanding dengan HR maksimum baru. */
export function proposeZones({ maxBpm, quality, isUnreliable }: HrPeak, current: HrSettings, marginBpm: number): HrSettings | null {
  if (maxBpm === null || quality !== "ok" || isUnreliable || maxBpm <= current.maxHr + marginBpm) return null;
  return { maxHr: maxBpm, zones: current.zones.map((limit) => Math.round((limit * maxBpm) / current.maxHr)) };
}
