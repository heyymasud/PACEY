// Butuh DB termigrasi (005c_wilayah_data).
import { afterAll, expect, test } from "vitest";
import { closeDb } from "../db";
import { findWilayah, nearestInCity, resolveForecastWilayah, searchWilayah, type Wilayah } from "./index";

afterAll(() => closeDb());

const CHOSEN = "96.04.22.2002"; // Papua Barat Daya: dataset sumber masih 92, BMKG memakai 96

async function chosen(): Promise<Wilayah> {
  const row = await findWilayah(CHOSEN);
  if (!row) throw new Error("data wilayah belum diimpor");
  return row;
}

test("cari kelurahan: nama persis lebih dulu, kata tambahan mempersempit", async () => {
  const all = await searchWilayah("menteng");
  expect(all[0]?.kelurahan).toBe("Menteng");
  const bogor = await searchWilayah("menteng bogor");
  expect(bogor[0]?.code).toBe("32.71.04.1001");
  expect(bogor.length).toBeLessThan(all.length);
  expect(bogor.every((w) => /bogor/i.test(`${w.kecamatan} ${w.kabkota}`))).toBe(true);
  expect(all.length).toBeLessThanOrEqual(20);
});

test("karakter pola dicari apa adanya; kosong → tidak ada hasil", async () => {
  expect(await searchWilayah("%%%")).toEqual([]);
  expect(await searchWilayah("  ")).toEqual([]);
});

test.each([["31.71.06.1001", "Asia/Jakarta"], ["61.71.01.1002", "Asia/Jakarta"], ["64.71.01.1001", "Asia/Makassar"], ["51.71.01.1001", "Asia/Makassar"], ["91.71.01.1001", "Asia/Jayapura"]])("zona waktu %s = %s (BR-NTF-03)", async (code, timezone) => {
  expect((await findWilayah(code))?.timezone).toBe(timezone);
});

test("terdekat selalu sekota dan kecamatan yang sama didahulukan", async () => {
  const near = await nearestInCity("31.71.06.1001");
  expect(near).toHaveLength(6);
  expect(new Set(near.map((w) => w.kecamatan)).size).toBe(3); // tidak habis di satu kecamatan
  expect(near.every((w) => w.kabkota === "Kota Adm. Jakarta Pusat")).toBe(true);
  expect(near[0]?.kecamatan).toBe("Menteng");
});

test("EC-ONB-02: tidak dikenal BMKG → kelurahan terdekat sekota yang dikenal", async () => {
  const start = await chosen();
  const [first, second] = await nearestInCity(CHOSEN);
  const resolved = await resolveForecastWilayah(start, async (code) => code !== CHOSEN && code !== first?.code);
  expect(resolved).toEqual(second);
  expect(resolved.kabkota).toBe(start.kabkota);
});

test("EC-ONB-02: seluruh kecamatan tidak dikenal BMKG → kecamatan lain sekota", async () => {
  const start = await chosen();
  const resolved = await resolveForecastWilayah(start, async (code) => !code.startsWith("96.04.22."));
  expect(resolved.kabkota).toBe(start.kabkota);
  expect(resolved.kecamatan).not.toBe(start.kecamatan);
});

test("BMKG mati atau tidak ada pengganti → pilihan pengguna tetap", async () => {
  const start = await chosen();
  expect(await resolveForecastWilayah(start, async () => null)).toEqual(start);
  expect(await resolveForecastWilayah(start, async () => false)).toEqual(start);
});
