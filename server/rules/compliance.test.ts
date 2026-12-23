import { expect, test } from "vitest";
import { assessSession, type ComplianceThresholds, type PlanFacts, type RideFacts } from "./compliance";
import { type HrSummary, summarizeHr } from "./hr-summary";
import ride from "./ride-nyata.fixture.json";

const T: ComplianceThresholds = { durationOkRatio: 0.8, zoneOkRatio: 0.7, spikeMaxS: 120, spikeTotalMaxRatio: 0.15, heatRelaxC: 32, untrustedMaxRatio: 0.1, overloadRatio: 1.3 };
const EASY: PlanFacts = { durationMin: 60, category: "santai", zoneTarget: 2, blocks: [], load: 50 };
const HARD: PlanFacts = { durationMin: 60, category: "berat", zoneTarget: 3, blocks: [{ minutes: 10 }, { minutes: 10 }], load: 60 };

const hrOf = (values: Partial<HrSummary>): HrSummary => ({ movingS: 0, zoneS: [], aboveTarget: [], inTarget: [], ...values });
/** Menit di Zona 2 dan di atasnya; `above` = segmen di atas zona target (detik). */
function easyRide(minutes: number, above: number[], extra: Partial<RideFacts> = {}): RideFacts {
  const movingS = minutes * 60;
  const aboveS = above.reduce((a, b) => a + b, 0);
  return { movingS, hrQuality: "ok", hr: hrOf({ movingS, zoneS: [0, movingS - aboveS, aboveS, 0, 0], aboveTarget: above.map((durationS, i) => ({ startS: i * 600, durationS })) }), offroadWrist: false, rpe: null, heatIndexC: null, load: 40, ...extra };
}
const label = (plan: PlanFacts, rides: RideFacts[]) => assessSession(plan, rides, T).label;

test("AC-INS-01: 50 dari 60 menit, 75% di zona → Sesuai", () => {
  expect(assessSession(EASY, [easyRide(50, [750])], T)).toMatchObject({ label: "sesuai", durationRatio: 0.833, zoneRatio: 0.75, flags: [] });
});

test("BR-INS-02: batas inklusif 80% durasi dan 70% zona; satu syarat → Sebagian, nol → Belum sesuai", () => {
  expect(label(EASY, [easyRide(48, [48 * 60 * 0.3])])).toBe("sesuai");
  expect(label(EASY, [easyRide(47, [600])])).toBe("sebagian");
  expect(label(EASY, [easyRide(48, [48 * 60 * 0.31])])).toBe("sebagian");
  expect(label(EASY, [easyRide(30, [900])])).toBe("belum_sesuai");
});

test("AC-INS-02: 3 lonjakan 90 detik = 7% → tidak dihitung, ditandai untuk tips tanjakan", () => {
  expect(assessSession(EASY, [easyRide(64, [90, 90, 90])], T)).toMatchObject({ label: "sesuai", zoneRatio: 1, flags: ["lonjakan_ditoleransi"] });
});

test("AC-INS-03: total lonjakan pendek 20% → semuanya dihitung", () => {
  const spikes = Array.from({ length: 8 }, () => 90); // 720 dari 3600 detik
  expect(assessSession(EASY, [easyRide(60, spikes)], T)).toMatchObject({ zoneRatio: 0.8, flags: [] });
  expect(assessSession(EASY, [easyRide(60, [...spikes, 600])], T)).toMatchObject({ label: "sebagian", zoneRatio: 0.633 });
});

test("BR-INS-03: segmen tepat 120 detik bukan lonjakan", () => {
  expect(assessSession(EASY, [easyRide(60, [120, 119])], T).zoneRatio).toBe(0.967);
});

test("AC-INS-04 & BR-INS-05: MTB pergelangan memakai durasi dan rasa ride, apa pun kualitas HR-nya", () => {
  const mtb = (minutes: number, rpe: RideFacts["rpe"], hrQuality: RideFacts["hrQuality"] = "ok") => [easyRide(minutes, [], { offroadWrist: true, rpe, hrQuality })];
  expect(assessSession(EASY, mtb(51, null), T)).toMatchObject({ label: "sebagian", zoneRatio: null, flags: ["mtb_pergelangan"] });
  expect(label(EASY, mtb(51, "pas"))).toBe("sesuai");
  expect(label(EASY, mtb(51, "berat"))).toBe("sebagian");
  expect(label(EASY, mtb(30, "ringan"))).toBe("sebagian");
  expect(label(EASY, mtb(30, null))).toBe("belum_sesuai");
  expect(label(HARD, mtb(51, "sangat_berat"))).toBe("sesuai");
  expect(label(HARD, mtb(51, "pas"))).toBe("sebagian");
  expect(assessSession(EASY, mtb(51, "pas", "rusak"), T)).toMatchObject({ label: "sesuai", flags: ["mtb_pergelangan", "hr_rusak"] });
});

test("AC-INS-05: heat index 34, rasa pas, 40% di atas zona → tidak dihitung; tanpa rasa ride aturan biasa", () => {
  const hot = (rpe: RideFacts["rpe"], heatIndexC = 34) => [easyRide(60, [1440], { rpe, heatIndexC })];
  expect(assessSession(EASY, hot("pas"), T)).toMatchObject({ label: "sesuai", zoneRatio: 1, flags: ["panas"] });
  expect(label(EASY, hot(null))).toBe("sebagian");
  expect(label(EASY, hot("berat"))).toBe("sebagian");
  expect(label(EASY, hot("pas", 31.9))).toBe("sebagian");
});

test("BR-INS-06 & EC-DAT-03: HR rusak atau tidak ada → durasi saja", () => {
  for (const [hrQuality, flag] of [["rusak", "hr_rusak"], ["tidak_ada", "tanpa_hr"]] as const) {
    expect(assessSession(EASY, [easyRide(48, [2400], { hrQuality })], T)).toMatchObject({ label: "sesuai", zoneRatio: null, flags: [flag] });
    expect(label(EASY, [easyRide(47, [], { hrQuality })])).toBe("belum_sesuai");
  }
  expect(label(EASY, [easyRide(60, [], { hrQuality: null, hr: null })])).toBe("sesuai");
});

test("EC-INS-01: 200% rencana tidak menurunkan label, hanya mengingatkan", () => {
  expect(assessSession(EASY, [easyRide(120, [], { load: 100 })], T)).toMatchObject({ label: "sesuai", durationRatio: 2, flags: ["beban_lebih"] });
  expect(assessSession(EASY, [easyRide(120, [], { load: null })], T).flags).toEqual(["beban_lebih"]);
  expect(assessSession(EASY, [easyRide(204, [], { load: 34, hrQuality: "rusak" })], T).flags).toContain("beban_lebih"); // ride nyata 2026-12-20
});

test("zona belum diketahui → durasi saja, ditandai", () => {
  const unknown = { ...easyRide(60, []), hr: hrOf({ movingS: 3600 }) };
  expect(assessSession(EASY, [unknown], T)).toMatchObject({ label: "sesuai", zoneRatio: null, flags: ["tanpa_zona"] });
});

/** inTarget dalam menit bergerak: [mulai, lama]. */
const hardRide = (minutes: number, runs: [number, number][], extra: Partial<RideFacts> = {}) =>
  easyRide(minutes, [], { hr: hrOf({ movingS: minutes * 60, zoneS: [0, 0, 0, 0, 0], inTarget: runs.map(([from, length]) => ({ startS: from * 60, durationS: length * 60 })) }), ...extra });

test("sesi berat: hanya jendela blok inti yang dihitung, tidak tumpang-tindih", () => {
  expect(assessSession(HARD, [hardRide(60, [[15, 10], [30, 10]])], T)).toMatchObject({ label: "sesuai", zoneRatio: 1 });
  expect(assessSession(HARD, [hardRide(60, [[15, 20]])], T).zoneRatio).toBe(1); // dua blok disambung
  expect(assessSession(HARD, [hardRide(60, [[15, 10]])], T)).toMatchObject({ label: "sebagian", zoneRatio: 0.5 }); // satu blok tidak dihitung dua kali
  expect(assessSession(HARD, [hardRide(60, [])], T)).toMatchObject({ label: "sebagian", zoneRatio: 0 });
  expect(assessSession(HARD, [hardRide(8, [[0, 8]])], T)).toMatchObject({ label: "belum_sesuai", zoneRatio: 0 }); // lebih pendek dari satu blok
});

test("BR-PRG-15: berangkat 30 + pulang 30 dinilai sebagai satu sesi 60 menit", () => {
  expect(label(EASY, [easyRide(30, [])])).toBe("sebagian");
  expect(assessSession(EASY, [easyRide(30, []), easyRide(30, [])], T)).toMatchObject({ label: "sesuai", durationRatio: 1, zoneRatio: 1 });
  expect(assessSession(HARD, [hardRide(30, [[15, 10]]), hardRide(30, [[5, 10]])], T)).toMatchObject({ label: "sesuai", zoneRatio: 1 });
  expect(label(EASY, [easyRide(15, []), easyRide(60, [])])).toBe("sesuai");
});

test("beberapa ride: rekaman buruk yang singkat diabaikan, yang lama membuat durasi saja; rasa terberat menentukan", () => {
  const broken = (minutes: number) => easyRide(minutes, [], { hrQuality: "tidak_ada" });
  expect(assessSession(EASY, [easyRide(57, []), broken(6)], T).zoneRatio).toBe(1);
  expect(assessSession(EASY, [easyRide(45, []), broken(15)], T).zoneRatio).toBeNull();
  const mtb = (rpe: RideFacts["rpe"]) => easyRide(30, [], { offroadWrist: true, rpe });
  expect(label(EASY, [mtb("pas"), mtb("sangat_berat")])).toBe("sebagian");
  expect(label(EASY, [mtb("pas"), mtb(null)])).toBe("sesuai");
});

test("fixture ride nyata pemilik (HR putus ±30%): durasi saja, tidak pernah persen zona", () => {
  const { quality, summary } = summarizeHr(ride, ride.zones, 2, { movingSpeedMinMs: 0.5, dropoutRatioMax: 0.1, jumpBpmPerS: 25, jumpCountMax: 5, maxSampleGapS: 10 });
  const facts = { ...easyRide(0, []), movingS: summary.movingS, hrQuality: quality, hr: summary };
  const plan = { ...EASY, durationMin: Math.round(summary.movingS / 60) };
  expect(assessSession(plan, [facts], T)).toMatchObject({ label: "sesuai", zoneRatio: null, flags: expect.arrayContaining(["hr_rusak"]) });
});
