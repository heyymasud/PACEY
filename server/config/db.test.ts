// Butuh DB termigrasi (005_seed_config).
import { afterAll, expect, test } from "vitest";
import { closeDb } from "../db";
import { getConfig } from "./index";

afterAll(() => closeDb());

test("membaca nilai seed dari config_value", async () => {
  expect(await getConfig("prg.ramp_ctl_max_per_week")).toBe(4);
});
