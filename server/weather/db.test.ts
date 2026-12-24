// Butuh DB termigrasi; sumber cuaca dipalsukan.
import { afterAll, expect, test } from "vitest";
import { closeDb, getRlsDb } from "../db";
import { loadForecast, viewWeather } from "./index";
import { clearForecasts, fakeSlots, fakeWeather, pickWilayah } from "./test-forecast";

const NOW = new Date("2026-12-22T22:00:00Z");
const later = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const codes: string[] = [];
const use = async (offset: number) => { const code = await pickWilayah(offset); codes.push(code); return code; };

afterAll(async () => {
  await clearForecasts(codes);
  await closeDb();
});

test("FR-WEA-01/02: BMKG disimpan 3 jam, AQI 1 jam; hanya kode kelurahan dan koordinat dibulatkan yang dikirim", async () => {
  const code = await use(0);
  const { fetchFn, urls } = fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 2, [{ at: "2026-12-23T00:00:00Z", desc: "Hujan Petir" }]), place: 41 });
  const forecast = await loadForecast(code, { now: NOW, fetchFn });
  expect(forecast?.slots[1]).toMatchObject({ rain: "petir", tempC: 26 });
  expect(forecast?.hours[0]).toEqual({ at: "2026-12-22T00:00:00Z", aqi: 60 });
  await loadForecast(code, { now: later(59), fetchFn });
  expect(urls).toHaveLength(2);
  await loadForecast(code, { now: later(61), fetchFn });
  expect(urls).toHaveLength(3);
  await loadForecast(code, { now: later(181), fetchFn });
  expect(urls).toHaveLength(5);
  expect(urls[0]).toBe(`https://www.bmkg.go.id/publik/cuaca/${code}`);
  expect(urls[1]).toContain("latitude=-41.00&longitude=170.04&hourly=us_aqi");
});

test("§ 3.3f: slot yang sudah lewat disimpan sampai 24 jam", async () => {
  const code = await use(1);
  await loadForecast(code, { now: NOW, ...fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 1), place: 42 }) });
  const next = await loadForecast(code, { now: later(240), ...fakeWeather({ slots: fakeSlots("2026-12-23T03:00:00Z", 1), place: 42 }) });
  expect(next?.slots.slice(0, 3).map(({ at }) => at)).toEqual(["2026-12-22T21:00:00Z", "2026-12-23T00:00:00Z", "2026-12-23T03:00:00Z"]);
  const nextDay = await loadForecast(code, { now: later(27 * 60), ...fakeWeather({ slots: fakeSlots("2026-12-24T00:00:00Z", 1), place: 42 }) });
  expect(nextDay?.slots.some(({ at }) => at === "2026-12-22T21:00:00Z")).toBe(false);
});

test("NFR-REL-03: BMKG mati → null, tidak ditanya lagi selama 5 menit, simpanan lama tidak dipakai sebagai prakiraan baru", async () => {
  const code = await use(2);
  await loadForecast(code, { now: NOW, ...fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 1), place: 43 }) });
  const { fetchFn, urls } = fakeWeather({ slots: "mati", place: 43 });
  expect(await loadForecast(code, { now: later(181), fetchFn })).toBeNull();
  expect(await loadForecast(code, { now: later(183), fetchFn })).toBeNull();
  expect(urls).toHaveLength(1);
  expect(await loadForecast(code, { now: later(187), ...fakeWeather({ slots: fakeSlots("2026-12-23T00:00:00Z", 1), place: 43 }) })).not.toBeNull();
});

test("AQI mati → prakiraan tetap ada tanpa AQI; jawaban BMKG yang tidak dikenal → null", async () => {
  expect(await loadForecast(await use(3), { now: NOW, ...fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 1), aqi: "mati", place: 44 }) })).toMatchObject({ hours: [] });
  expect(await loadForecast(await use(4), { now: NOW, ...fakeWeather({ slots: [{ datetime: "besok" }], place: 45 }) })).toBeNull();
  expect(await getRlsDb().selectFrom("weather_snapshot").select("adm4_code").where("adm4_code", "=", codes.at(-1) ?? "").executeTakeFirst()).toBeUndefined();
});

test("putusan cuaca hanya ada sebelum jam gowes; sarannya sampai sesinya selesai", async () => {
  const forecast = { slots: [{ at: "2026-12-24T09:00:00Z", tempC: 25, humidity: 80, windKmh: 6, rain: "lebat" as const, desc: "Hujan Sedang" }], hours: [] };
  const ride = { date: "2026-12-24", startMin: 16 * 60, durationMin: 40, timezone: "Asia/Jakarta" };
  const tip = "Hujan sedang: tunda sampai reda.";
  expect(await viewWeather(forecast, ride, new Date("2026-12-24T09:00:00Z"))).toMatchObject({ level: "tunda", tip });
  expect(await viewWeather(forecast, ride, new Date("2026-12-24T09:01:00Z"))).toMatchObject({ level: null, tip });
  expect(await viewWeather(forecast, ride, new Date("2026-12-24T09:41:00Z"))).toMatchObject({ level: null, tip: null });
});
