import type { ProgressCard } from "../model/types";

/** XP yang kurang ke tier berikutnya dan bagian batang yang terisi; null = tier tertinggi. Tier tidak pernah turun, jadi XP-nya boleh di bawah ambang tier sekarang. */
export function tierProgress({ tier, xp, thresholds }: Pick<ProgressCard, "tier" | "xp" | "thresholds">): { remaining: number; percent: number } | null {
  const next = thresholds[tier - 1];
  if (next === undefined) return null;
  const from = thresholds[tier - 2] ?? 0;
  return { remaining: Math.max(0, next - xp), percent: Math.min(100, Math.max(0, ((xp - from) / (next - from)) * 100)) };
}
