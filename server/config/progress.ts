import { z } from "zod";
import type { BadgeConfig } from "../rules/badge";
import type { MissionConfig } from "../rules/mission";
import type { XpValues } from "../rules/xp";
import { getConfig, getNumberConfig } from "./index";

const xp = z.number().int().nonnegative();
const positive = z.number().positive();
const schema = z.object({
  xp: z.object({ sesuai: xp, sebagian: xp, belum_sesuai: xp, istirahat: xp, ride_bebas: xp, checkin: xp, minggu_penuh: xp, misi: xp, lencana: xp }),
  thresholds: z.array(positive).length(5), // tier 2–6
  badge: z.object({ ride_km: positive, climb_m: positive, total_km: positive, weeks: z.tuple([positive, positive]), week_ok_ratio: positive, event_ratio: positive }),
  mission: z.object({ checkin_days: positive, km_ratio: positive, km_min: positive }),
  awayDays: positive,
});
export type ProgressConfig = { xp: XpValues; thresholds: number[]; badge: BadgeConfig; mission: MissionConfig; awayDays: number };

/** Angka T3 gamifikasi (BR-GAM-01, BR-GAM-05, FR-GAM-03, FR-GAM-04). */
export async function loadProgressConfig(): Promise<ProgressConfig> {
  const [values, thresholds, badge, mission, awayDays] = await Promise.all([getConfig("gam.xp"), getConfig("gam.tier_xp"), getConfig("gam.badge"), getConfig("gam.mission"), getNumberConfig("gam.away_days")]);
  return schema.parse({ xp: values, thresholds, badge, mission, awayDays });
}
