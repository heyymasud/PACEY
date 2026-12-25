import { describe, expect, test } from "vitest";
import { buildConstraints, estimateLoad, fallbackWeek, type PlannedSession, type ProgramConfig, type ProgramInput, type RuleId, validateWeek } from "./program";

const config: ProgramConfig = {
  rampCtlMaxPerWeek: 4,
  calibrationHistoryWeeks: 4,
  calibrationWeeks: { ada_riwayat: 1, tanpa_riwayat: 2 },
  hardMaxFoundation: 1,
  hardMaxBuild: 2,
  recoveryWeekLoadRatio: 0.6,
  foundationWeeks: 4,
  resumeAfterPause: [{ max_days: 7, ratio: 0.8 }, { max_days: 14, ratio: 0.6 }, { max_days: null, ratio: 0.5 }],
  loadPerHour: { 1: 30, 2: 50, 3: 70, 4: 90 },
  longRide: { start_min: 90, growth_ratio: 1.1 },
  event: { taperVolumeCut: 0.41, peakWeeks: 2, miniTaper: { days: 2, max_min: 45 } },
};

type Week = ProgramInput["pastWeeks"][number];
/** n minggu program setelah kalibrasi, sesuai BR-PRG-11. */
const weeks = (n: number): Week[] => Array.from({ length: n }, (_, i) => ({ phase: i < 4 ? "fondasi" : "bangun", cycleNo: Math.floor(i / 4) + 1, weekInCycle: (i % 4) + 1 }));
const calibration = (n: number): Week[] => Array.from({ length: n }, () => ({ phase: "kalibrasi", cycleNo: 1, weekInCycle: null }));
const everyDay = (maxMinutes: number) => Array.from({ length: 7 }, () => ({ available: true, maxMinutes }));

const input = (over: Partial<ProgramInput> = {}): ProgramInput => ({
  firstWeekday: 0, historyWeeksAtStart: 10, pastWeeks: weeks(6), schedule: everyDay(120), longRideWeekday: 5, ctl: 40, previousWeekLoad: 300,
  longestRecentRideMin: 120, previousDayHard: false, done: { hardSessions: 0, load: 0 }, goals: ["performa"], locked: false, paused: false, resume: null, events: [], mainEvent: null, config, ...over,
});
const ride = (weekday: number, kind: "endurance" | "ride_panjang" | "pemulihan" | "tempo" | "interval", durationMin = 45): PlannedSession => ({
  weekday, kind, durationMin,
  zoneTarget: { pemulihan: 1, endurance: 2, ride_panjang: 2, tempo: 3, interval: 4 }[kind],
  blocks: kind === "tempo" ? [{ minutes: 20, zone: 3 }] : kind === "interval" ? [4, 4, 4].map((minutes) => ({ minutes, zone: 4 as const })) : [],
});
const hardCount = (week: PlannedSession[]) => week.filter((s) => s.kind === "tempo" || s.kind === "interval").length;

describe("fase & minggu (BR-PRG-04, 11, 16)", () => {
  test.each<[string, number, Week[], string, number, number | null]>([
    ["tanpa riwayat: kalibrasi 1", 0, [], "kalibrasi", 1, null],
    ["tanpa riwayat: kalibrasi 2", 0, calibration(1), "kalibrasi", 1, null],
    ["tanpa riwayat: selesai", 0, calibration(2), "fondasi", 1, 1],
    ["riwayat <4 minggu: 1 minggu saja", 3, calibration(1), "fondasi", 1, 1],
    ["riwayat 4 minggu: tanpa kalibrasi", 4, [], "fondasi", 1, 1],
    ["fondasi minggu 4", 10, weeks(3), "fondasi", 1, 4],
    ["bangun mulai", 10, weeks(4), "bangun", 2, 1],
    ["bangun berulang", 10, weeks(8), "bangun", 3, 1],
  ])("%s", (_name, historyWeeksAtStart, pastWeeks, phase, cycleNo, weekInCycle) => {
    expect(buildConstraints(input({ historyWeeksAtStart, pastWeeks }))).toMatchObject({ phase, cycleNo, weekInCycle, recoveryWeek: weekInCycle === 4 });
  });

  test("BR-PRG-01: batas sesi berat per minggu program", () => {
    const max = (pastWeeks: Week[], historyWeeksAtStart = 10) => buildConstraints(input({ pastWeeks, historyWeeksAtStart })).maxHardSessions;
    expect([max([], 0), max([]), max(weeks(1)), max(weeks(2)), max(weeks(4))]).toEqual([0, 0, 0, 1, 2]);
    expect(max([...calibration(2), ...weeks(1)], 0)).toBe(0);
    expect(max([...calibration(2), ...weeks(2)], 0)).toBe(1);
  });
});

describe("beban maksimum", () => {
  test("BR-PRG-03: 7 × CTL + 42 × ramp; tanpa CTL dianggap 0; minggu parsial hanya hari tersisa", () => {
    expect(buildConstraints(input({ firstWeekday: 5 })).maxLoad).toBe(2 * 40 + 42 * 4);
    expect(buildConstraints(input()).maxLoad).toBe(7 * 40 + 42 * 4);
    expect(buildConstraints(input({ ctl: null })).maxLoad).toBe(168);
  });

  test("beban yang sudah dijalani minggu ini dikurangkan dari batas minggu penuh, tidak pernah negatif", () => {
    const cap = (firstWeekday: number, load: number) => buildConstraints(input({ firstWeekday, done: { hardSessions: 0, load } })).maxLoad;
    expect([cap(3, 50), cap(3, 300), cap(3, 999)]).toEqual([4 * 40 + 168, 448 - 300, 0]);
  });

  test("BR-PRG-04: minggu pemulihan 60% minggu sebelumnya", () => {
    expect(buildConstraints(input({ pastWeeks: weeks(7) })).maxLoad).toBeCloseTo(180);
    expect(buildConstraints(input({ pastWeeks: weeks(7), previousWeekLoad: null })).maxLoad).toBeCloseTo(448 * 0.6);
  });

  test.each([[7, 0.8], [8, 0.6], [14, 0.6], [15, 0.5]])("BR-PRG-08: jeda %i hari → × %d", (pauseDays, ratio) => {
    expect(buildConstraints(input({ resume: { pauseDays, loadBeforePause: 200 } })).maxLoad).toBeCloseTo(200 * ratio);
    expect(buildConstraints(input({ resume: { pauseDays, loadBeforePause: 0 } })).maxLoad).toBeCloseTo(448 * ratio); // tanpa beban lama, bukan minggu kosong
  });

  test("beban sesi berat = blok di zonanya + sisanya Zona 2", () => {
    expect(estimateLoad(ride(0, "tempo", 60), config.loadPerHour)).toBeCloseTo((20 * 70 + 40 * 50) / 60);
    expect(estimateLoad(ride(0, "pemulihan", 30), config.loadPerHour)).toBeCloseTo(15);
  });
});

describe("validateWeek menolak pelanggaran", () => {
  const base = [ride(0, "endurance"), ride(2, "endurance"), ride(5, "ride_panjang", 90)];
  const rules = (draft: PlannedSession[], over: Partial<ProgramInput> = {}) => [...new Set(validateWeek(draft, buildConstraints(input(over))).map((v) => v.rule))];

  test("minggu wajar lolos", () => expect(rules([...base, ride(3, "tempo", 60)])).toEqual([]));

  test.each<[string, RuleId, PlannedSession[], Partial<ProgramInput>]>([
    ["AC-PRG-01 sesi berat di minggu ke-2 fondasi", "BR-PRG-01", [...base, ride(3, "tempo")], { pastWeeks: weeks(1) }],
    ["AC-ONB-03 sesi berat saat kalibrasi", "BR-PRG-01", [...base, ride(3, "tempo")], { pastWeeks: [], historyWeeksAtStart: 0 }],
    ["BR-PRG-04 sesi berat di minggu pemulihan", "BR-PRG-01", [...base, ride(3, "tempo")], { pastWeeks: weeks(7) }],
    ["susun ulang: jatah sesi berat sudah terpakai", "BR-PRG-01", [...base, ride(3, "tempo")], { done: { hardSessions: 2, load: 0 } }],
    ["sesi berat sebanyak Zona 2", "BR-PRG-01", [ride(0, "endurance"), ride(3, "tempo")], {}],
    ["AC-PRG-02 dua sesi berat berurutan", "BR-PRG-02", [...base, ride(3, "tempo"), ride(4, "interval")], {}],
    ["berat Senin setelah Minggu berat", "BR-PRG-02", [ride(0, "tempo"), ride(2, "endurance"), ride(5, "ride_panjang")], { previousDayHard: true }],
    ["berat di hari pertama susun ulang setelah hari berat", "BR-PRG-02", [ride(2, "tempo"), ride(3, "endurance"), ride(5, "ride_panjang")], { previousDayHard: true, firstWeekday: 2 }],
    ["interval di fase fondasi", "FR-PRG-02", [...base, ride(3, "interval")], { pastWeeks: weeks(2) }],
    ["satu blok Zona 4 panjang", "FR-PRG-02", [...base, { ...ride(3, "interval", 90), blocks: [{ minutes: 40, zone: 4 }] }], {}],
    ["tanpa pemanasan & pendinginan", "FR-PRG-02", [...base, { ...ride(3, "tempo", 60), blocks: [{ minutes: 59, zone: 3 }] }], {}],
    ["beban melebihi ramp", "BR-PRG-03", base, { ctl: 0, config: { ...config, rampCtlMaxPerWeek: 1 } }],
    ["AC-PRG-02 hari tidak bisa", "BR-PRG-09", base, { schedule: everyDay(120).map((d, i) => (i === 2 ? { available: false, maxMinutes: 0 } : d)) }],
    ["AC-PRG-02 melebihi menit", "BR-PRG-09", base, { schedule: everyDay(60) }],
    ["ride panjang di hari lain", "BR-PRG-10", [ride(4, "ride_panjang")], {}],
    ["sesi sebelum hari pertama", "BR-PRG-16", base, { firstWeekday: 1 }],
    ["ride panjang melonjak", "FR-PRG-02", [ride(5, "ride_panjang", 120)], { longestRecentRideMin: 60 }],
    ["durasi di luar pustaka", "FR-PRG-02", [ride(0, "endurance", 100)], {}],
    ["blok di zona salah", "FR-PRG-02", [...base, { ...ride(3, "tempo"), blocks: [{ minutes: 10, zone: 4 }] }], {}],
    ["dua sesi sehari", "FR-PRG-02", [ride(0, "endurance"), ride(0, "pemulihan", 30)], {}],
    ["tanpa hari istirahat", "FR-PRG-02", [0, 1, 2, 3, 4, 6].map((d) => ride(d, "endurance")).concat(ride(5, "ride_panjang")), {}],
    ["program terkunci", "BR-PRG-12", base, { locked: true }],
    ["mode jeda", "BR-PRG-08", base, { paused: true }],
    ["BR-EVT-02 berat sehari sebelum event", "BR-EVT-02", [ride(0, "endurance"), ride(2, "endurance"), ride(5, "tempo")], { events: [{ weekday: 6, isMain: false, load: 100 }] }],
    ["BR-EVT-02 berat Senin setelah event Minggu", "BR-EVT-02", [ride(0, "tempo"), ride(2, "endurance"), ride(5, "ride_panjang")], { events: [{ weekday: -1, isMain: false, load: 100 }] }],
    ["sesi di hari event", "BR-PRG-09", base, { events: [{ weekday: 2, isMain: false, load: 0 }] }],
    ["ride panjang di minggu event", "BR-PRG-10", base, { events: [{ weekday: 6, isMain: false, load: 0 }] }],
  ])("%s → %s", (_name, rule, draft, over) => expect(rules(draft, over)).toContain(rule));
});

describe("fallbackWeek", () => {
  const week = (over: Partial<ProgramInput> = {}) => fallbackWeek(buildConstraints(input(over)));

  test("fase bangun: 2 sesi berat, ride panjang di hari pilihan, ada istirahat", () => {
    const plan = week();
    expect(hardCount(plan)).toBe(2);
    expect(plan.find((s) => s.kind === "ride_panjang")?.weekday).toBe(5);
    expect(plan.some((s) => s.kind === "istirahat")).toBe(true);
  });

  test("minggu pemulihan & kalibrasi tanpa sesi berat", () => {
    expect(hardCount(week({ pastWeeks: weeks(7) }))).toBe(0);
    expect(hardCount(week({ pastWeeks: [], historyWeeksAtStart: 0 }))).toBe(0);
  });

  test("BR-PRG-17: turun berat → Zona 2 menggantikan pemulihan, sesi berat tetap", () => {
    const usual = week();
    const weightLoss = week({ goals: ["bugar", "turun_berat"] });
    expect(usual.some((s) => s.kind === "pemulihan")).toBe(true);
    expect(weightLoss.some((s) => s.kind === "pemulihan")).toBe(false);
    expect(hardCount(weightLoss)).toBe(hardCount(usual));
  });

  test("EC-PRG-01: semua hari tidak bisa → hanya istirahat + catatan", () => {
    const c = buildConstraints(input({ schedule: everyDay(0).map(() => ({ available: false, maxMinutes: 0 })) }));
    expect(c.notes).toContain("tanpa_hari");
    expect(fallbackWeek(c).every((s) => s.kind === "istirahat")).toBe(true);
  });

  test("EC-PRG-02: ride panjang dibatasi maks menit + catatan", () => {
    const c = buildConstraints(input({ schedule: everyDay(60) }));
    expect(c.notes).toContain("ride_panjang_terbatas");
    expect(fallbackWeek(c).find((s) => s.kind === "ride_panjang")?.durationMin).toBeLessThanOrEqual(60);
  });

  test("minggu parsial hanya mengisi hari yang tersisa; terkunci → kosong", () => {
    expect(week({ firstWeekday: 3 }).map((s) => s.weekday)).toEqual([3, 4, 5, 6]);
    expect(week({ locked: true })).toEqual([]);
  });
});

describe("event utama (BR-EVT-03, FR-EVT-04, FR-EVT-06)", () => {
  /** `offset` = hari dari Senin minggu ini ke event. */
  const plan = (offset: number, over: Partial<ProgramInput> = {}, taperDays = 7) => {
    const events = offset >= -2 && offset <= 8 ? [{ weekday: offset, isMain: true, load: 250 }] : [];
    return buildConstraints(input({ pastWeeks: weeks(6), mainEvent: { offset, taperDays, baseLoad: 300 }, events, ...over }));
  };

  test("dari event Minggu mundur: latihan → puncak 2 minggu → taper → pemulihan", () => {
    expect(plan(27, { pastWeeks: weeks(5) })).toMatchObject({ phase: "bangun" });
    expect(plan(20)).toMatchObject({ phase: "puncak", weekInCycle: 1, recoveryWeek: false, allowsInterval: true });
    const peak: Week = { phase: "puncak", cycleNo: 2, weekInCycle: 1 };
    expect(plan(13, { pastWeeks: [...weeks(6), peak] })).toMatchObject({ phase: "puncak", weekInCycle: 2 });
    expect(plan(6, { pastWeeks: [...weeks(6), peak, { ...peak, weekInCycle: 2 }] })).toMatchObject({ phase: "taper", weekInCycle: 1, recoveryWeek: false });
    const after = plan(-1, { pastWeeks: [...weeks(6), { phase: "taper", cycleNo: 2, weekInCycle: 1 }], previousWeekLoad: 400 });
    expect(after).toMatchObject({ phase: "bangun", weekInCycle: 4, recoveryWeek: true, maxHardSessions: 0 });
    expect(after.maxLoad).toBeCloseTo(300 * 0.6); // dari beban sebelum taper, bukan minggu event
    expect(plan(-8, { pastWeeks: [...weeks(6), { phase: "bangun", cycleNo: 2, weekInCycle: 4 }] })).toMatchObject({ phase: "bangun", cycleNo: 3, weekInCycle: 1 });
  });

  test("BR-EVT-03: beban minggu taper turun 41%, dan sesi berat tetap ada", () => {
    expect(plan(6).maxLoad).toBeCloseTo(300 * 0.59);
    expect(plan(6).maxHardSessions).toBe(1); // satu jatah dipakai event
    const two = plan(13, {}, 14);
    expect(two).toMatchObject({ phase: "taper", maxHardSessions: 2, allowsInterval: true });
    expect(two.maxLoad).toBeCloseTo(300 * 0.59);
    expect(plan(6, { mainEvent: { offset: 6, taperDays: 7, baseLoad: null } }).maxLoad).toBeCloseTo(448 * 0.59);
  });

  test.each([[7, 11, 3 / 7], [7, 10, 4 / 7], [10, 13, 4 / 7], [14, 20, 1 / 7]])("taper %i hari, event %i hari dari Senin: diturunkan sebanding %d minggu", (taperDays, offset, share) => {
    const isTaper = share >= 4 / 7;
    expect(plan(offset, { pastWeeks: weeks(5) }, taperDays).phase === "taper").toBe(isTaper);
    expect(plan(offset, { pastWeeks: weeks(5) }, taperDays).maxLoad).toBeCloseTo((isTaper ? 300 : 448) * (1 - 0.41 * share));
  });

  test("minggu pemulihan yang jatuh di puncak pertama tetap dijalani; fondasi belum selesai → tanpa puncak dan interval; kalibrasi didahulukan", () => {
    expect(plan(20, { pastWeeks: weeks(7) })).toMatchObject({ phase: "bangun", recoveryWeek: true });
    expect(plan(13, { pastWeeks: weeks(2) })).toMatchObject({ phase: "fondasi" });
    expect(plan(6, { pastWeeks: weeks(3) })).toMatchObject({ phase: "taper", allowsInterval: false });
    expect(plan(6, { pastWeeks: [], historyWeeksAtStart: 0 })).toMatchObject({ phase: "kalibrasi", maxHardSessions: 0 });
  });

  test("event dibatalkan: setelah puncak langsung pemulihan, setelah taper siklus baru", () => {
    const next = (phase: "puncak" | "taper") => buildConstraints(input({ pastWeeks: [...weeks(6), { phase, cycleNo: 2, weekInCycle: 1 }] }));
    expect(next("puncak")).toMatchObject({ phase: "bangun", recoveryWeek: true });
    expect(next("taper")).toMatchObject({ phase: "bangun", cycleNo: 3, weekInCycle: 1 });
  });

  test("sisa minggu setelah event utama ringan; event latihan hanya sehari", () => {
    expect(plan(2).easyDays).toEqual([0, 1, 3, 4, 5, 6]);
    expect(buildConstraints(input({ events: [{ weekday: 2, isMain: false, load: 100 }] }))).toMatchObject({ easyDays: [0, 1, 3], maxMinutes: [45, 45, 0, 45, 120, 120, 120], maxHardSessions: 1, maxLoad: 348 });
    // Yang sudah dijalani sudah masuk done.load, jadi tidak dikurangi dua kali.
    expect(buildConstraints(input({ firstWeekday: 3, done: { hardSessions: 0, load: 100 }, events: [{ weekday: 2, isMain: false, load: 100 }] })).maxLoad).toBe(4 * 40 + 168);
  });

  test("AC-EVT-01: batas kenaikan tetap berlaku di minggu mana pun sebelum event", () => {
    for (let offset = 0; offset < 60; offset++) expect(plan(offset, { mainEvent: { offset, taperDays: 7, baseLoad: 5000 } }).maxLoad).toBeLessThanOrEqual(7 * 40 + 42 * 4);
  });
});

/** PRNG berbenih agar kegagalan bisa diulang. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("properti: fallbackWeek selalu lolos validateWeek (20.000 input acak)", () => {
  const random = mulberry32(20261222);
  const int = (max: number) => Math.floor(random() * (max + 1));
  const pick = <T,>(items: T[]) => items[int(items.length - 1)] as T;
  const seen = { hard: 0, long: 0, recovery: 0, blocked: 0, empty: 0, event: 0, taper: 0 };
  for (let i = 0; i < 20_000; i++) {
    const history = pick([0, 1, 3, 4, 50]);
    const calibrationNeeded = history >= 4 ? 0 : history > 0 ? 1 : 2;
    const programWeeks = int(14);
    const value = input({
      firstWeekday: pick([0, 0, 0, int(6)]),
      historyWeeksAtStart: history,
      pastWeeks: programWeeks === 0 ? calibration(int(calibrationNeeded)) : [...calibration(calibrationNeeded), ...weeks(programWeeks)],
      schedule: Array.from({ length: 7 }, () => { const available = random() < 0.6; return { available, maxMinutes: available ? pick([0, 20, 30, 40, 45, 60, 90, 120, 180, 600, int(600)]) : 0 }; }),
      longRideWeekday: pick([null, int(6), int(6), int(6)]),
      ctl: pick([null, 0, random() * 5, random() * 120]),
      previousWeekLoad: pick([null, 0, random() * 20, random() * 900]),
      longestRecentRideMin: pick([null, int(400)]),
      previousDayHard: random() < 0.3,
      done: random() < 0.3 ? { hardSessions: Math.floor(random() * 3), load: random() * 400 } : { hardSessions: 0, load: 0 },
      goals: [pick(["performa", "bugar", "turun_berat"] as const)],
      locked: random() < 0.05,
      paused: random() < 0.05,
      resume: random() < 0.15 ? { pauseDays: int(40), loadBeforePause: random() * 600 } : null,
      events: random() < 0.3 ? Array.from({ length: 1 + int(1) }, () => ({ weekday: int(10) - 2, isMain: random() < 0.5, load: random() * 400 })) : [],
      mainEvent: random() < 0.3 ? { offset: int(40) - 7, taperDays: pick([7, 10, 14]), baseLoad: pick([null, random() * 600]) } : null,
    });
    const c = buildConstraints(value);
    const plan = fallbackWeek(c);
    const violations = validateWeek(plan, c);
    if (violations.length > 0) throw new Error(`iterasi ${i}: ${JSON.stringify({ violations, value, plan })}`);
    if (hardCount(plan) > 0) seen.hard++;
    if (plan.some((s) => s.kind === "ride_panjang")) seen.long++;
    if (c.recoveryWeek) seen.recovery++;
    if (c.events.length > 0) seen.event++;
    if (c.phase === "taper") seen.taper++;
    if (c.blockedBy) seen.blocked++;
    else if (plan.every((s) => s.kind === "istirahat")) seen.empty++;
  }
  // Input acak benar-benar menyentuh tiap cabang, bukan lolos karena minggunya kosong.
  expect(Math.min(...Object.values(seen))).toBeGreaterThan(200);
  expect(seen.empty).toBeLessThan(6_000);
});
