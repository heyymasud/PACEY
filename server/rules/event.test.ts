import { describe, expect, test } from "vitest";
import { assessReadiness, estimateEvent, type EventConfig, type EventCourse, taperDaysFor, weeksSinceTaperStart } from "./event";
import { isRacePlanReady, planCarbLoad, planPacing, reviewPacing } from "./race-plan";

const config: EventConfig = {
  taperDaysByCtl: [{ below: 40, days: 7 }, { below: 60, days: 10 }, { below: null, days: 14 }], taperVolumeCut: 0.41, peakWeeks: 2, weeklyLoadRatio: 1,
  pace: { road_kmh: 20, mtb_kmh: 12, climb_m_per_h: 600 }, miniTaper: { days: 2, max_min: 45 }, pacingShare: 0.2,
  carbLoad: { standar: { above_min: 120, extra_portions: 2 }, terlatih: { above_min: 90, g_per_kg: [10, 12], hours: [36, 48] } },
};
const loadPerHour = { 1: 30, 2: 50, 3: 70, 4: 90 };
const fondo: EventCourse = { kind: "gran_fondo", distanceKm: 100, elevationM: null };
const pace = { usualKmh: null, loadPerHour, config };
const assess = (daysUntil: number, ctl: number | null, course = fondo) => assessReadiness(course, { ...pace, daysUntil, ctl, rampCtlMaxPerWeek: 4 });

describe("perkiraan event", () => {
  test("lama dari kecepatan biasanya, kecepatan bawaan menurut jenis, dan tanjakan", () => {
    expect(estimateEvent(fondo, pace)).toEqual({ minutes: 300, load: 250 });
    expect(estimateEvent({ ...fondo, elevationM: 1200 }, pace)).toEqual({ minutes: 420, load: 350 });
    expect(estimateEvent(fondo, { ...pace, usualKmh: 25 }).minutes).toBe(240);
    expect(estimateEvent({ kind: "mtb", distanceKm: 24, elevationM: 0 }, pace).minutes).toBe(120);
    expect(estimateEvent({ ...fondo, kind: "lomba_road" }, pace).load).toBe(350); // Zona 3
  });

  test("BR-EVT-03: 7 hari untuk pemula sampai 14 hari untuk terlatih", () => {
    expect([null, 0, 39.9, 40, 59.9, 60, 120].map((ctl) => taperDaysFor(ctl, config.taperDaysByCtl))).toEqual([7, 7, 7, 10, 10, 14, 14]);
  });

  test("awal taper dicari mundur, juga dari minggu setelah event", () => {
    expect([13, 6, -1].map((offset) => weeksSinceTaperStart(offset, 14))).toEqual([0, 1, 2]);
    expect([6, -1].map((offset) => weeksSinceTaperStart(offset, 7))).toEqual([0, 1]);
  });
});

describe("cek kesiapan (BR-EVT-04)", () => {
  test("AC-EVT-01: 100 km dalam 3 minggu untuk pemula → terlalu singkat, dengan jarak dan tanggal yang realistis", () => {
    // 3 minggu − taper 7 hari = 2 minggu naik: 20 + 2 × 4 = 28, perlu 36.
    expect(assess(21, 20)).toEqual({ status: "terlalu_singkat", ctl: 20, neededCtl: 36, shorterKm: 75, daysNeeded: 5 * 7 + 7 });
    expect(assess(5 * 7 + 7, 20).status).toBe("cukup"); // tanggal yang disarankan memang cukup
    expect(assess(5 * 7 + 6, 20).status).toBe("terlalu_singkat");
    expect(assess(21, 20, { ...fondo, distanceKm: 75 }).status).toBe("cukup"); // jaraknya juga
  });

  test("sudah cukup bugar, belum ada data, dan yang terlalu jauh untuk dipendekkan", () => {
    expect(assess(5, 40)).toEqual({ status: "cukup", ctl: 40, neededCtl: 36 });
    expect(assess(21, null)).toEqual({ status: "tidak_diketahui", neededCtl: 36 });
    expect(assess(3, 0)).toMatchObject({ status: "terlalu_singkat", shorterKm: null });
    expect(assess(3, 0, { ...fondo, distanceKm: 1000 })).toMatchObject({ daysNeeded: null }); // tidak tercapai dalam dua tahun
  });
});

describe("rencana hari H", () => {
  const limits = [120, 140, 155, 170, 185];

  test("AC-EVT-02, BR-EVT-05: tersedia mulai H-3 sampai hari H", () => {
    expect([4, 3, 0, -1].map(isRacePlanReady)).toEqual([false, true, true, false]);
  });

  test("pacing: awal paling pelan; 'finish dengan aman' tidak pernah lewat Zona 2; tanpa data detak tetap ada zonanya", () => {
    const plan = (kind: EventCourse["kind"], safeFinish = false, zoneLimits = limits) => planPacing({ kind, distanceKm: 101.4 }, { safeFinish, zoneLimits, share: 0.2 });
    expect(plan("gran_fondo")).toEqual([
      { part: "awal", fromKm: 0, toKm: 20, zone: 2, hr: { min: 121, max: 130 } }, { part: "tengah", fromKm: 20, toKm: 81, zone: 2, hr: { min: 121, max: 140 } }, { part: "akhir", fromKm: 81, toKm: 101, zone: 3, hr: { min: 141, max: 155 } },
    ]);
    expect(plan("lomba_road").map(({ zone }) => zone)).toEqual([2, 3, 3]);
    expect(plan("lomba_road", true).map(({ zone }) => zone)).toEqual([2, 2, 2]);
    expect(plan("touring", false, []).map(({ hr }) => hr)).toEqual([null, null, null]);
  });

  test("BR-EVT-06, BR-FUE-06: carb loading menurut level; kondisi medis tanpa angka", () => {
    const load = (level: "standar" | "terlatih", minutes: number, weightKg: number | null = 68, medical = false) => planCarbLoad({ level, minutes, weightKg, medical }, config.carbLoad);
    expect(load("standar", 120)).toBeNull();
    expect(load("standar", 121)).toEqual({ kind: "porsi", extraPortions: 2 });
    expect(load("terlatih", 90)).toBeNull();
    expect(load("terlatih", 91)).toEqual({ kind: "gram", gPerKg: [10, 12], hours: [36, 48], gramsPerDay: [680, 820] });
    expect(load("terlatih", 300, null)).toMatchObject({ gramsPerDay: null });
    expect(load("terlatih", 300, 68, true)).toBeNull();
  });

  test("FR-EVT-06: pacing dinilai dari waktu di atas Zona 3", () => {
    expect(reviewPacing([0, 6000, 3000, 900, 100], 0.15)).toEqual({ highMin: 17, isTooHard: false });
    expect(reviewPacing([0, 5000, 3000, 2000, 0], 0.15)).toEqual({ highMin: 33, isTooHard: true });
    expect(reviewPacing([], 0.15)).toBeNull();
  });
});
