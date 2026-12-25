import { z } from "zod";
import type { EventConfig } from "../rules/event";
import { getConfig } from "./index";

const positive = z.number().positive();
const pair = z.tuple([positive, positive]);
const schema = z.object({
  taperDaysByCtl: z.array(z.object({ below: positive.nullable(), days: z.number().int().positive() })).refine((steps) => steps.at(-1)?.below === null),
  taperVolumeCut: positive.max(0.9),
  peakWeeks: z.number().int().nonnegative(),
  weeklyLoadRatio: positive,
  pace: z.object({ road_kmh: positive, mtb_kmh: positive, climb_m_per_h: positive }),
  miniTaper: z.object({ days: z.number().int().positive(), max_min: positive }),
  pacingShare: positive.max(0.5),
  carbLoad: z.object({ standar: z.object({ above_min: positive, extra_portions: positive }), terlatih: z.object({ above_min: positive, g_per_kg: pair, hours: pair }) }),
});

/** Angka T3 persiapan event (BR-EVT-02…06). */
export async function loadEventConfig(): Promise<EventConfig> {
  const [taperDaysByCtl, taperVolumeCut, peakWeeks, weeklyLoadRatio, pace, miniTaper, pacingShare, carbLoad] = await Promise.all([
    getConfig("evt.taper_days_by_ctl"), getConfig("evt.taper_volume_cut"), getConfig("evt.peak_weeks"), getConfig("evt.weekly_load_ratio"),
    getConfig("evt.pace"), getConfig("evt.mini_taper"), getConfig("evt.pacing_share"), getConfig("evt.carb_load"),
  ]);
  return schema.parse({ taperDaysByCtl, taperVolumeCut, peakWeeks, weeklyLoadRatio, pace, miniTaper, pacingShare, carbLoad });
}
