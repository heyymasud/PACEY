import { expect, test } from "vitest";
import { describeLimits, describeNotes, type InsightFacts, templateInsight } from "./insight";

const FACTS: InsightFacts = {
  session: { label: "sesuai", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 80, zoneOk: true, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [8, 40, 12, 0, 0], recording: null, rpe: null },
  day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 12 }], similar: null,
};
const withSession = (values: Partial<NonNullable<InsightFacts["session"]>>, rest: Partial<InsightFacts> = {}): InsightFacts => ({ ...FACTS, ...rest, session: FACTS.session && { ...FACTS.session, ...values } });
const two = (gapMin: number, above: [number, number] = [0, 0]): InsightFacts["day"] => [
  { isThis: false, part: "pagi", minutes: 30, gapMin: null, aboveZoneMin: above[0] }, { isThis: true, part: "sore", minutes: 30, gapMin, aboveZoneMin: above[1] },
];

test("AC-INS-02/04/05 & EC-INS-01: catatan wajib datang dari mesin aturan", () => {
  expect(describeNotes({ ...FACTS, flags: ["lonjakan_ditoleransi"] }).join()).toContain("tanjakan");
  expect(describeNotes({ ...FACTS, flags: ["panas"] }).join()).toContain("Panas menaikkan detak jantung");
  expect(describeNotes({ ...FACTS, flags: ["beban_lebih"] }).join()).toContain("di atas rencana");
  const unjudged = { zonePct: null, zoneOk: null };
  expect(describeLimits(withSession(unjudged, { flags: ["mtb_pergelangan", "hr_rusak"] }))).toEqual([expect.stringContaining("Chest strap"), expect.stringContaining("Isi rasa ride")]);
  expect(describeNotes(FACTS)).toEqual([]);
  expect(describeLimits(withSession(unjudged, { flags: ["tanpa_hr", "hr_rusak"], day: two(60) }))).toEqual([expect.stringContaining("ride lain hari itu")]);
});

test("dua ride: penyebab disebut; hanya ride panjang yang dipecah dengan jeda panjang diberi catatan", () => {
  expect(describeNotes(withSession({ zoneOk: false }, { day: two(570, [0, 22]) }))).toEqual(["Yang paling lama di atas zona santai: ride sore, 22 menit."]);
  expect(describeNotes(withSession({ kind: "ride_panjang" }, { day: two(570) })).join()).toContain("sekali jalan");
  expect(describeNotes(withSession({ kind: "ride_panjang" }, { day: two(20) }))).toEqual([]);
  expect(describeNotes({ ...FACTS, day: two(570) })).toEqual([]);
  expect(templateInsight({ ...FACTS, day: two(570) }).assessment).toContain("2 ride");
});

test("EC-DAT-03: tanpa HR → tertulis zona tidak dapat dinilai; ride bebas tanpa kata penilaian", () => {
  expect(describeLimits(withSession({ zonePct: null, zoneOk: null }, { flags: ["tanpa_hr"] }))[0]).toContain("zona tidak dapat dinilai");
  // Ride singkat tanpa HR di samping ride utama yang dinilai: tidak boleh berkata zonanya tidak dinilai.
  expect(describeLimits({ ...FACTS, flags: ["tanpa_hr"] })).toEqual([expect.stringContaining("tidak ikut dihitung di zona")]);
  expect(describeLimits({ ...FACTS, session: null, flags: ["tanpa_hr"] })[0]).not.toContain("Penilaian");
});

test("BR-INS-08: ride bebas tidak dibandingkan dengan rencana", () => {
  const text = templateInsight({ ...FACTS, session: null });
  expect(text.assessment).toBe("Ride ini di luar sesi program. Bebannya tetap dihitung.");
  expect(Object.values(text).join(" ")).not.toMatch(/sesuai|rencana/);
});

test("saran mengikuti hasil ride, tidak selalu sama", () => {
  const advice = [FACTS, withSession({ hard: true }), withSession({ zoneOk: null }), withSession({ zoneOk: null }, { ride: { ...FACTS.ride, rpe: "berat" } })].map((facts) => templateInsight(facts).improve);
  expect(advice).toEqual([expect.stringContaining("ngobrol"), expect.stringContaining("rata"), expect.stringContaining("10 menit pertama"), expect.stringContaining("gigi ringan")]);
});

test("perbandingan dengan ride serupa", () => {
  expect(templateInsight({ ...FACTS, similar: { daysAgo: 7, minutes: 52, km: 18, load: 40 } }).comparison).toBe("Dibanding ride serupa 7 hari sebelumnya: 8 menit lebih lama, bebannya 45 dibanding 40.");
  expect(templateInsight({ ...FACTS, similar: { daysAgo: 7, minutes: 60, km: null, load: null } }).comparison).toContain("sama lamanya.");
});

const HOLE = { recordedMin: 41, missingMin: 19, isErratic: false };
const broken = (recording: InsightFacts["ride"]["recording"] = HOLE): InsightFacts["ride"] => ({ ...FACTS.ride, zoneMin: [8, 26, 7, 0, 0], recording });

test("BR-INS-06, FR-INS-07: rekaman rusak → satu catatan menurut sebabnya, zona diceritakan dari yang terekam", () => {
  const session = withSession({ zonePct: null, zoneOk: null }, { flags: ["hr_rusak"], ride: broken() });
  expect(describeLimits(session)).toEqual(["19 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat. Sesinya dinilai dari durasi saja."]);
  expect(templateInsight(session).assessment).toBe("Waktu gowesmu memenuhi rencana hari itu. Dari 41 menit di ride ini yang detaknya terekam, paling lama di Zona 2: 26 menit.");
  const free: InsightFacts = { ...session, session: null };
  expect(describeLimits(free)).toEqual(["19 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat."]);
  expect(templateInsight(free).assessment).toContain("Zona 2: 26 menit");
  expect(describeLimits({ ...free, ride: broken({ ...HOLE, isErratic: true }) })).toEqual([expect.stringContaining("melonjak tidak wajar")]);
  expect(describeLimits({ ...free, ride: { ...broken({ ...HOLE, missingMin: null }), zoneMin: null } })).toEqual(["Detak jantungnya tidak terekam dengan baik, jadi angkanya mungkin tidak akurat."]);
  // Ride singkat yang rusak di samping ride utama yang dinilai: kedua catatannya tampil.
  expect(describeLimits({ ...FACTS, flags: ["hr_rusak"], ride: broken() })).toEqual([expect.stringContaining("19 menit"), expect.stringContaining("tidak ikut dihitung")]);
});
