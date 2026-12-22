// Butuh DB termigrasi (005_seed_config).
import { afterAll, expect, test } from "vitest";
import { closeDb } from "../db";
import { getConfig } from "./index";
import { loadProgramConfig } from "./program";

afterAll(() => closeDb());

test("membaca nilai seed dari config_value", async () => {
  expect(await getConfig("prg.ramp_ctl_max_per_week")).toBe(4);
});

test("angka program di config_value lengkap dan berbentuk benar", async () => {
  const config = await loadProgramConfig();
  expect(config).toMatchObject({ rampCtlMaxPerWeek: 4, hardMaxBuild: 2, foundationWeeks: 4, recoveryWeekLoadRatio: 0.6 });
});
