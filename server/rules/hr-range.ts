// Rentang HR target sesi (FR-PRG-05). Batas zona dari intervals.icu (BR-DAT-04), atau perkiraan dari usia sampai ada (BR-PRG-16).
export type HrEstimate = { max_base: number; max_per_year: number; zone_upper_pct: number[] };
/** min null = tanpa batas bawah (Zona 1). */
export type HrRange = { min: number | null; max: number };

/** Batas atas tiap zona (bpm), sama bentuknya dengan connection.hr_zones. */
export function estimateZoneLimits(age: number, estimate: HrEstimate): number[] {
  const maxHr = estimate.max_base - estimate.max_per_year * age;
  return estimate.zone_upper_pct.map((pct) => Math.round((maxHr * pct) / 100));
}

export function hrRange(zone: number | null, zoneLimits: readonly number[]): HrRange | null {
  const max = zone === null ? undefined : zoneLimits[zone - 1];
  if (zone === null || max === undefined) return null;
  const below = zoneLimits[zone - 2];
  return { min: below === undefined ? null : below + 1, max };
}
