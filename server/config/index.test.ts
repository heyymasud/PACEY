import { expect, test, vi } from "vitest";
import { createConfig } from "./index";

test("nilai di-cache 60 detik lalu dibaca ulang", async () => {
  let t = 0;
  const load = vi.fn(async () => 0.8);
  const get = createConfig(load, () => t);
  expect(await get("ins.duration_ok_ratio")).toBe(0.8);
  t = 59_999;
  await get("ins.duration_ok_ratio");
  expect(load).toHaveBeenCalledTimes(1);
  t = 60_000;
  await get("ins.duration_ok_ratio");
  expect(load).toHaveBeenCalledTimes(2);
});

test("nilai T3 null → error jelas menyebut kunci", async () => {
  const get = createConfig(async () => null);
  await expect(get("fue.fluid_table")).rejects.toThrow(/"fue.fluid_table" bernilai null/);
});

test("kunci tidak ada → error", async () => {
  const get = createConfig(async () => undefined);
  await expect(get("x")).rejects.toThrow(/"x" tidak ada/);
});
