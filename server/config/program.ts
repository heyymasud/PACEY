import { z } from "zod";
import type { ProgramConfig } from "../rules/program";
import { getConfig } from "./index";

const positive = z.number().positive();

const schema = z.object({
  rampCtlMaxPerWeek: positive,
  calibrationHistoryWeeks: positive,
  calibrationWeeks: z.object({ ada_riwayat: positive, tanpa_riwayat: positive }),
  hardMaxFoundation: z.number().int().nonnegative(),
  hardMaxBuild: z.number().int().nonnegative(),
  recoveryWeekLoadRatio: positive,
  foundationWeeks: positive,
  resumeAfterPause: z.array(z.object({ max_days: positive.nullable(), ratio: positive })).refine((steps) => steps.at(-1)?.max_days === null),
  loadPerHour: z.object({ 1: positive, 2: positive, 3: positive, 4: positive }),
  longRide: z.object({ start_min: positive, growth_ratio: positive }),
});

/** Angka T3 mesin aturan program dari config_value (NFR-MNT-02); bentuk salah → galat jelas, bukan program ngawur. */
export async function loadProgramConfig(): Promise<ProgramConfig> {
  const [ramp, historyWeeks, calibrationWeeks, hardFoundation, hardBuild, recovery, phaseWeeks, resume, loadPerHour, longRide] = await Promise.all([
    getConfig("prg.ramp_ctl_max_per_week"),
    getConfig("prg.calibration_history_weeks"),
    getConfig("prg.calibration_weeks"),
    getConfig("prg.hard_max_foundation_wk3"),
    getConfig("prg.hard_max_build"),
    getConfig("prg.recovery_week_load_ratio"),
    getConfig("prg.phase_weeks"),
    getConfig("prg.resume_after_pause"),
    getConfig("prg.load_per_hour"),
    getConfig("prg.long_ride"),
  ]);
  return schema.parse({
    rampCtlMaxPerWeek: ramp,
    calibrationHistoryWeeks: historyWeeks,
    calibrationWeeks,
    hardMaxFoundation: hardFoundation,
    hardMaxBuild: hardBuild,
    recoveryWeekLoadRatio: recovery,
    foundationWeeks: z.object({ fondasi: positive }).parse(phaseWeeks).fondasi,
    resumeAfterPause: resume,
    loadPerHour,
    longRide,
  });
}
