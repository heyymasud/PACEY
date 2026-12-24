// Butuh DB termigrasi (005_seed_config).
import { afterAll, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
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

test("lima transaksi yang membaca konfigurasi bersamaan tidak saling menunggu koneksi", async () => {
  const transactions = 5; // = ukuran pool
  let started = 0;
  let release: () => void = () => undefined;
  const allStarted = new Promise<void>((resolve) => { release = resolve; });
  const readInside = (key: string) => withUser("tidak-ada", async () => {
    if (++started === transactions) release();
    await allStarted;
    return getConfig(key);
  });
  const keys = ["cht.card_ttl_h", "hr.max_new_margin_bpm", "ins.duration_ok_ratio", "wea.shorten_ratio", "saf.red_flag_terms"];
  expect(await Promise.all(keys.map(readInside))).toHaveLength(transactions);
});
