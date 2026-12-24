import { describe, expect, test } from "vitest";
import { findProblems, heatIndexC, levelFor, nearestHeatIndex, proposeForWeather, readRideWeather, type RideWeather, type Slot, tipFor, type WeatherOptions } from "./weather";

const thresholds = { hotC: 32, dangerC: 39, aqiReduce: 151, aqiStop: 201 };
const clear: RideWeather = { tempC: 26, heatIndexC: 27, windKmh: 5, rain: "tidak", desc: "Berawan", aqi: 60 };
const storm: RideWeather = { ...clear, rain: "petir", desc: "Hujan Petir" };
const slot = (at: string, changes: Partial<Slot> = {}): Slot => ({ at, tempC: 26, humidity: 80, windKmh: 5, rain: "tidak", desc: "Berawan", ...changes });

describe("heat index (tabel NWS)", () => {
  // °F, RH, HI °F dari tabel resmi NWS.
  test.each([[90, 70, 105], [100, 40, 109], [86, 90, 105], [80, 40, 80], [96, 50, 108]])("%i°F %i%% → %i°F", (f, humidity, expected) => {
    const index = (heatIndexC(((f - 32) * 5) / 9, humidity) * 9) / 5 + 32;
    expect(Math.abs(index - expected)).toBeLessThan(1.3);
  });
  test("udara sejuk tidak memakai regresi", () => expect(heatIndexC(20, 80)).toBeCloseTo(20.2, 0));
});

test("BR-INS-04: slot terdekat dalam ±3 jam, selain itu null", () => {
  const slots = [slot("2026-12-23T00:00:00Z", { tempC: 33, humidity: 70 }), slot("2026-12-23T03:00:00Z", { tempC: 20, humidity: 50 })];
  expect(nearestHeatIndex(slots, new Date("2026-12-23T01:00:00Z"))).toBeGreaterThan(40);
  expect(nearestHeatIndex(slots, new Date("2026-12-23T06:00:00Z"))).toBeLessThan(21);
  expect(nearestHeatIndex(slots, new Date("2026-12-23T06:01:00Z"))).toBeNull();
  expect(nearestHeatIndex([], new Date())).toBeNull();
});

describe("cuaca selama gowes", () => {
  const slots = [slot("2026-12-22T21:00:00Z"), slot("2026-12-23T00:00:00Z", { rain: "petir", desc: "Hujan Petir", windKmh: 21 })];
  const at = (time: string) => Date.parse(`2026-12-22T${time}:00Z`);
  test("mengambil keadaan terburuk di sepanjang ride", () => {
    expect(readRideWeather(slots, [{ at: "2026-12-22T22:00:00Z", aqi: 90 }, { at: "2026-12-22T23:00:00Z", aqi: 155.4 }], at("22:30"), 120)).toMatchObject({ rain: "petir", windKmh: 21, aqi: 155 });
    expect(readRideWeather(slots, [], at("22:30"), 60)).toMatchObject({ rain: "tidak", aqi: null });
  });
  test("di luar jangkauan prakiraan → null", () => {
    expect(readRideWeather(slots, [], at("20:59"), 60)).toBeNull();
    expect(readRideWeather(slots, [], Date.parse("2026-12-23T03:00:00Z"), 60)).toBeNull();
  });
});

test("BR-WEA-01: batas panas dan AQI inklusif, yang paling gawat dulu", () => {
  const at = (changes: Partial<RideWeather>) => findProblems({ ...clear, ...changes }, thresholds);
  expect([at({ heatIndexC: 31 }), at({ heatIndexC: 32 }), at({ heatIndexC: 39 })]).toEqual([[], ["panas"], ["panas_bahaya"]]);
  expect([at({ aqi: 150 }), at({ aqi: 151 }), at({ aqi: 200 }), at({ aqi: 201 }), at({ aqi: null })]).toEqual([[], ["udara_sedang"], ["udara_sedang"], ["udara_buruk"], []]);
  expect(at({ rain: "petir", heatIndexC: 40, aqi: 160 })).toEqual(["petir", "panas_bahaya", "udara_sedang"]);
});

test("putusan mengikuti masalah terberat", () => {
  expect([levelFor([]), levelFor(["hujan_ringan"]), levelFor(["panas"]), levelFor(["udara_buruk", "hujan_ringan"]), levelFor(["petir"])]).toEqual(["aman", "hati_hati", "hati_hati", "tunda", "tunda"]);
});

test("saran hujan memakai kata BMKG, bukan selalu deras", () => {
  expect(tipFor(["hujan_lebat"], "Hujan Sedang")).toBe("Hujan sedang: tunda sampai reda.");
  expect(tipFor(["hujan_lebat"], "Hujan Lebat")).toBe("Hujan lebat: tunda sampai reda.");
  expect(tipFor([], "Berawan")).toBeNull();
});

describe("BR-WEA-02: urutan usulan", () => {
  const tempo = { kind: "tempo" as const, durationMin: 60, blocks: [{ minutes: 10, zone: 3 as const }, { minutes: 10, zone: 3 as const }] };
  const propose = (options: Partial<WeatherOptions>) => proposeForWeather({ session: tempo, startMin: 330, weather: storm, times: [], days: [], thresholds, shortenRatio: 0.7, ...options });
  const time = (startMin: number, weather = clear) => ({ startMin, weather });

  test("AC-WEA-01: jam lain → hari lain → istirahat", () => {
    const days = [{ date: "2026-12-24", weather: storm }, { date: "2026-12-26", weather: clear }];
    expect(propose({ times: [time(600), time(420), time(360, storm)], days })).toEqual({ problem: "petir", to: { type: "jam", rideTime: "07:00" } });
    expect(propose({ times: [time(420, storm)], days })).toEqual({ problem: "petir", to: { type: "hari", date: "2026-12-26" } });
    expect(propose({ days: [{ date: "2026-12-24", weather: storm }] })).toEqual({ problem: "petir", to: { type: "istirahat" } });
  });
  test("jam yang bersih menang atas jam lebih dekat yang masih panas", () => {
    expect(propose({ times: [time(360, { ...clear, heatIndexC: 34 }), time(900)] })?.to).toEqual({ type: "jam", rideTime: "15:00" });
    expect(propose({ times: [time(360, { ...clear, heatIndexC: 34 })] })?.to).toEqual({ type: "jam", rideTime: "06:00" });
  });
  test("AC-WEA-02: AQI 210 → tidak gowes di luar saat itu", () => {
    expect(propose({ weather: { ...clear, aqi: 210 } })).toEqual({ problem: "udara_buruk", to: { type: "istirahat" } });
  });
  test("panas 32–39: lebih pagi; bila tidak bisa, hanya sesi berat yang dipersingkat", () => {
    const hot = { ...clear, heatIndexC: 36 };
    expect(propose({ weather: hot, startMin: 960, times: [time(1020), time(360)] })?.to).toEqual({ type: "jam", rideTime: "06:00" });
    expect(propose({ weather: hot, startMin: 960, times: [time(1020)] })?.to).toMatchObject({ type: "singkat", kind: "tempo", durationMin: 45, blocks: [{ minutes: 10 }, { minutes: 10 }] });
    expect(propose({ weather: hot, session: { kind: "endurance", durationMin: 90, blocks: [] } })).toBeNull();
  });
  test("sesi berat yang dipersingkat tetap punya blok paling lama separuh durasi", () => {
    const heavy = { ...tempo, blocks: [{ minutes: 15, zone: 3 as const }, { minutes: 15, zone: 3 as const }] };
    expect(propose({ weather: { ...clear, aqi: 160 }, session: heavy })?.to).toMatchObject({ durationMin: 45, blocks: [{ minutes: 15 }] });
    expect(propose({ weather: { ...clear, aqi: 160 }, session: { ...tempo, durationMin: 45 } })).toBeNull();
  });
  test("hujan ringan dan cuaca aman tidak menghasilkan usulan", () => {
    expect(propose({ weather: { ...clear, rain: "ringan" } })).toBeNull();
    expect(propose({ weather: clear })).toBeNull();
  });
});
