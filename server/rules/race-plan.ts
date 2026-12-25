// Rencana hari H (FR-EVT-05, FR-EVT-07, BR-EVT-05, BR-EVT-06; arsitektur § 3.3i). Fungsi murni.
import type { EventConfig, EventCourse } from "./event";
import type { FuelLevel } from "./fueling-level";
import { type HrRange, hrRange } from "./hr-range";

/** BR-EVT-05. */
export const RACE_PLAN_DAYS = 3;
export const isRacePlanReady = (daysUntil: number): boolean => daysUntil >= 0 && daysUntil <= RACE_PLAN_DAYS;

export const RACE_PARTS = ["awal", "tengah", "akhir"] as const;
export type PacePart = { part: (typeof RACE_PARTS)[number]; fromKm: number; toKm: number; zone: 2 | 3; hr: HrRange | null };

/** Awal selalu paling pelan: separuh bawah Zona 2. "Finish dengan aman" = Zona 2 sampai selesai (BR-EVT-04). */
export function planPacing({ kind, distanceKm }: Pick<EventCourse, "kind" | "distanceKm">, { safeFinish, zoneLimits, share }: { safeFinish: boolean; zoneLimits: readonly number[]; share: number }): PacePart[] {
  const zones: Record<PacePart["part"], 2 | 3> = { awal: 2, tengah: !safeFinish && kind === "lomba_road" ? 3 : 2, akhir: safeFinish ? 2 : 3 };
  const turns = [0, Math.round(distanceKm * share), Math.round(distanceKm * (1 - share)), Math.round(distanceKm)];
  return RACE_PARTS.map((part, i) => {
    const range = hrRange(zones[part], zoneLimits);
    const hr = part === "awal" && range?.min != null ? { min: range.min, max: Math.floor((range.min + range.max) / 2) } : range;
    return { part, fromKm: turns[i] ?? 0, toKm: turns[i + 1] ?? 0, zone: zones[part], hr };
  });
}

export type CarbLoad =
  | { kind: "porsi"; extraPortions: number }
  /** `gramsPerDay` null = berat badan belum diisi. */
  | { kind: "gram"; gPerKg: [number, number]; hours: [number, number]; gramsPerDay: [number, number] | null };

/** null = eventnya terlalu singkat untuk itu, atau ada kondisi medis (BR-FUE-06): layar menampilkan rujukan, bukan angka. */
export function planCarbLoad({ level, minutes, weightKg, medical }: { level: FuelLevel; minutes: number; weightKg: number | null; medical: boolean }, { standar, terlatih }: EventConfig["carbLoad"]): CarbLoad | null {
  if (medical) return null;
  if (level === "terlatih") {
    if (minutes <= terlatih.above_min) return null;
    const [low, high] = terlatih.g_per_kg;
    const toGrams = (perKg: number, weight: number) => Math.round((perKg * weight) / 10) * 10;
    return { kind: "gram", gPerKg: terlatih.g_per_kg, hours: terlatih.hours, gramsPerDay: weightKg === null ? null : [toGrams(low, weightKg), toGrams(high, weightKg)] };
  }
  return minutes > standar.above_min ? { kind: "porsi", extraPortions: standar.extra_portions } : null;
}

/** Hasil event dibanding perkiraan (FR-EVT-06). `isTooHard` = terlalu lama di atas Zona 3, zona tertinggi di rencana. null = tidak terbaca. */
export function reviewPacing(zoneS: number[], highShareMax: number): { highMin: number; isTooHard: boolean } | null {
  const total = zoneS.reduce((sum, seconds) => sum + seconds, 0);
  if (total === 0) return null;
  const high = zoneS.slice(3).reduce((sum, seconds) => sum + seconds, 0);
  return { highMin: Math.round(high / 60), isTooHard: high / total > highShareMax };
}
