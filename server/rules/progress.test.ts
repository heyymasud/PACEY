import { describe, expect, test } from "vitest";
import { addDays } from "../time";
import { type BadgeConfig, listBadges } from "./badge";
import { isBonusSafe, type Mission, type MissionConfig, planMissions, trackMission } from "./mission";
import { type BodyDay, buildProof, findFitnessDrop } from "./proof";
import { type History, listXp, type SessionFact, summarizeWeeks, tierFor, type WeekFacts, type XpValues } from "./xp";

const VALUES: XpValues = { sesuai: 100, sebagian: 60, belum_sesuai: 30, istirahat: 30, ride_bebas: 20, checkin: 10, minggu_penuh: 150, misi: 75, lencana: 50 };
const TIERS = [1300, 5000, 12000, 22000, 36000];
const MONDAY = "2026-12-21";
let nextId = 0;
const session = (date: string, facts: Partial<SessionFact> = {}): SessionFact => ({ id: String((nextId += 1)), date, kind: "ride", minutes: 60, label: null, isDurationOk: true, hasFeel: false, isSkipped: false, ...facts });
const rest = (date: string, facts: Partial<SessionFact> = {}) => session(date, { kind: "istirahat", minutes: 0, ...facts });
const history = (facts: Partial<History>): History => ({ today: "2026-12-28", sessions: [], rides: [], checkins: [], events: [], dropped: [], ...facts });
const ride = (date: string, facts: Partial<History["rides"][number]> = {}) => ({ date, isFree: false, isHard: false, km: 20, climbM: 50, ...facts });
const xpOf = (facts: Partial<History>) => { const all = history(facts); return listXp(all, summarizeWeeks(all), VALUES).reduce<Record<string, number>>((sum, { source, xp }) => ({ ...sum, [source]: (sum[source] ?? 0) + xp }), {}); };

describe("XP (BR-GAM-01…03, 05)", () => {
  test("minggu sempurna dengan 4 sesi: 935 XP bersama 3 misi", () => {
    const sessions = [rest(MONDAY), ...[1, 3, 5, 6].map((day) => session(addDays(MONDAY, day), { label: "sesuai" })), rest(addDays(MONDAY, 2)), rest(addDays(MONDAY, 4))];
    const xp = xpOf({ sessions, checkins: [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(MONDAY, day)) });
    expect(xp).toEqual({ sesi: 400, istirahat: 90, checkin: 70, minggu_penuh: 150 });
    expect(Object.values(xp).reduce((sum, value) => sum + value, 0) + 3 * VALUES.misi).toBe(935);
  });
  test("label lain bernilai lebih kecil; satu sesi terlewat → tanpa bonus minggu penuh", () => {
    expect(xpOf({ sessions: [session(MONDAY, { label: "sebagian" }), session("2026-12-22", { label: "belum_sesuai" }), session("2026-12-23")] })).toEqual({ sesi: 90 });
  });
  test("istirahat pilihan pengguna tetap sesi yang tidak dijalani", () => {
    expect(xpOf({ sessions: [session(MONDAY, { label: "sesuai" }), rest("2026-12-22", { isSkipped: true })] }).minggu_penuh).toBeUndefined();
  });
  test("dijeda di tengah minggu: tanpa bonus minggu penuh", () => {
    expect(xpOf({ sessions: [session(MONDAY, { label: "sesuai" })], dropped: ["2026-12-24"] })).toEqual({ sesi: 100 });
  });
  test("hari istirahat: hanya yang sudah lewat, tanpa ride berat; ride santai tidak membatalkannya", () => {
    const sessions = [rest(MONDAY), rest("2026-12-22"), rest("2026-12-23")];
    expect(xpOf({ today: "2026-12-23", sessions, rides: [ride(MONDAY, { isFree: true, isHard: true }), ride("2026-12-22", { isFree: true })] })).toEqual({ istirahat: 30, ride_bebas: 40 });
  });
  test("AC-GAM-02: dua ride bebas sehari → satu kali 20 XP; ride sesi bukan ride bebas", () => {
    expect(xpOf({ rides: [ride(MONDAY, { isFree: true }), ride(MONDAY, { isFree: true }), ride("2026-12-22")] })).toEqual({ ride_bebas: 20 });
  });
  test("tier naik tepat di ambangnya", () => {
    expect([0, 1299, 1300, 35999, 36000, 99999].map((xp) => tierFor(xp, TIERS))).toEqual([1, 1, 2, 5, 6, 6]);
  });
});

describe("misi (FR-GAM-03, BR-GAM-07)", () => {
  const CONFIG: MissionConfig = { checkin_days: 5, km_ratio: 0.9, km_min: 10 };
  const week = (facts: Partial<WeekFacts> = {}): WeekFacts => ({ weekStart: MONDAY, planned: 4, done: [], longestMin: 120, rests: 3, restsTaken: [], checkins: [], longestRideKm: 0, isCut: false, ...facts });
  const plan = (facts: Partial<WeekFacts> = {}, context = {}) => planMissions(week(facts), { today: facts.weekStart ?? MONDAY, usualKmh: 20, isRecovery: false, ...context }, CONFIG);
  const threeWeeks = [0, 7, 14].map((days) => addDays(MONDAY, days));

  test("dua dari program, satu bonus yang bergilir tiap minggu", () => {
    const missions = threeWeeks.map((weekStart) => plan({ weekStart }));
    for (const [program, long] of missions) expect([program, long]).toEqual([{ kind: "sesi", target: 3 }, { kind: "ride_panjang", target: 120 }]);
    expect(missions.map((all) => all[2]).toSorted((a, b) => (a?.kind ?? "").localeCompare(b?.kind ?? ""))).toEqual([{ kind: "checkin", target: 5 }, { kind: "jarak", target: 35 }, { kind: "rasa_ride", target: 4 }]);
  });
  test("satu sesi → misi istirahat; tanpa sesi → tanpa misi; mulai Sabtu → check-in paling banyak 2 hari", () => {
    expect(plan({ planned: 1, rests: 6 })[0]).toEqual({ kind: "istirahat", target: 6 });
    expect(plan({ planned: 0 })).toEqual([]);
    const late = threeWeeks.flatMap((weekStart) => plan({ weekStart }, { today: addDays(weekStart, 5) })).filter(({ kind }) => kind === "checkin");
    expect(late).toEqual([{ kind: "checkin", target: 2 }]);
  });
  test("BR-GAM-07: misi jarak ditolak bila melebihi sesi terpanjang, di minggu pemulihan, atau kecepatannya belum diketahui", () => {
    const km: Mission = { kind: "jarak", target: 40 };
    expect(isBonusSafe(km, week(), { usualKmh: 20, isRecovery: false })).toBe(true);
    expect(isBonusSafe({ ...km, target: 41 }, week(), { usualKmh: 20, isRecovery: false })).toBe(false);
    expect(isBonusSafe(km, week(), { usualKmh: 20, isRecovery: true })).toBe(false);
    for (const context of [{ isRecovery: true }, { usualKmh: null }]) expect(threeWeeks.flatMap((weekStart) => plan({ weekStart }, context)).some(({ kind }) => kind === "jarak")).toBe(false);
  });

  const missions: Mission[] = [{ kind: "sesi", target: 3 }, { kind: "ride_panjang", target: 120 }, { kind: "jarak", target: 35 }];
  const track = (kind: Mission["kind"], target: number, facts: Partial<WeekFacts>, today = "2026-12-24") => trackMission({ kind, target }, missions, week(facts), today);
  const done = (count: number, facts: Partial<SessionFact> = {}) => Array.from({ length: count }, () => session(MONDAY, { label: "sesuai", ...facts }));

  test("hitungan, selesai, dan gagal setelah minggunya lewat", () => {
    expect(track("sesi", 3, { done: done(2) })).toEqual({ status: "aktif", count: 2, target: 3 });
    expect(track("sesi", 3, { done: done(4) })).toEqual({ status: "selesai", count: 3, target: 3 });
    expect(track("sesi", 3, { done: done(2) }, "2026-12-28").status).toBe("gagal");
    expect(track("jarak", 35, { longestRideKm: 34.9 })).toEqual({ status: "aktif", count: 34, target: 35 });
  });
  test("ride terpanjang selesai hanya bila waktunya cukup", () => {
    expect(track("ride_panjang", 120, { done: done(1, { minutes: 120, isDurationOk: false }) }).status).toBe("aktif");
    expect(track("ride_panjang", 120, { done: done(1, { minutes: 120 }) }).status).toBe("selesai");
  });
  test("sesi yang dibatalkan karena keselamatan menurunkan target; habis = dilewati", () => {
    expect(track("sesi", 3, { planned: 2, done: done(1) }).status).toBe("selesai");
    expect(track("ride_panjang", 120, { longestMin: 45, done: done(1, { minutes: 45 }) }).status).toBe("selesai");
    expect(track("jarak", 35, { longestMin: 60 }).target).toBe(17);
    expect(track("sesi", 3, { planned: 0 }).status).toBe("dilewati");
  });
  test("dijeda di tengah minggu: tidak cair sebelum target aslinya tercapai, dan dilewati, bukan gagal", () => {
    const cut = { planned: 2, isCut: true, done: done(2) };
    expect(track("sesi", 3, cut)).toEqual({ status: "aktif", count: 2, target: 3 });
    expect(track("sesi", 3, cut, "2026-12-28").status).toBe("dilewati");
    expect(track("sesi", 3, { ...cut, planned: 3, done: done(3) }).status).toBe("selesai");
  });
  test("rasa ride: semua sesi yang dijalani; yang terlewat tidak dituntut", () => {
    expect(track("rasa_ride", 4, { done: done(3, { hasFeel: true }) }).status).toBe("aktif");
    expect(track("rasa_ride", 4, { done: done(3, { hasFeel: true }) }, "2026-12-28").status).toBe("selesai");
    expect(track("rasa_ride", 4, { done: [...done(2, { hasFeel: true }), ...done(1)] }, "2026-12-28").status).toBe("gagal");
    expect(track("rasa_ride", 4, {}, "2026-12-28").status).toBe("gagal");
  });
});

describe("lencana (FR-GAM-04)", () => {
  const CONFIG: BadgeConfig = { ride_km: 50, climb_m: 300, total_km: 1000, weeks: [4, 12], week_ok_ratio: 0.7, event_ratio: 0.9 };
  const START = "2026-10-05";
  /** Satu minggu dengan `planned` sesi, `done` dijalani. */
  const weekOf = (index: number, planned: number, done: number) => Array.from({ length: planned }, (_, i) => session(addDays(START, index * 7 + i), { label: i < done ? "sesuai" : null }));
  const badges = (facts: Partial<History>) => { const all = history(facts); return Object.fromEntries(listBadges(all, summarizeWeeks(all), CONFIG).map(({ key, date }) => [key, date])); };

  test("FR-EVT-06: event selesai bila jaraknya ≥90%, di tanggal event itu", () => {
    const events = [{ date: addDays(START, 6), km: 100 }];
    expect(badges({ events, rides: [ride(addDays(START, 6), { km: 90 })] })).toMatchObject({ event: addDays(START, 6) });
    expect(badges({ events, rides: [ride(addDays(START, 6), { km: 89 }), ride(addDays(START, 5), { km: 100 })] })).not.toHaveProperty("event");
  });

  test("tanggal pertama kali tercapai", () => {
    expect(badges({ sessions: [session("2026-12-22", { label: "belum_sesuai" })], rides: [ride("2026-12-24", { km: 60 }), ride("2026-12-23", { km: 50, climbM: 300 }), ride("2026-12-25", { km: 890 })] }))
      .toEqual({ sesi_pertama: "2026-12-22", ride_jauh: "2026-12-23", tanjakan: "2026-12-23", total_km: "2026-12-25" });
  });
  test("4 minggu konsisten ≥70%; minggu tanpa sesi dilewati, minggu bolong mengulang", () => {
    expect(badges({ sessions: [0, 1, 3, 4].flatMap((index) => weekOf(index, 4, 3)) }).konsisten_1).toBe("2026-11-08");
    expect(badges({ sessions: [0, 1, 3, 4].flatMap((index) => weekOf(index, 4, index === 3 ? 2 : 3)) }).konsisten_1).toBeUndefined();
    expect(badges({ today: "2026-10-31", sessions: [0, 1, 2, 3].flatMap((index) => weekOf(index, 4, 4)) }).konsisten_1).toBeUndefined(); // minggu ke-4 belum selesai
  });
});

describe("bukti progres (BR-GAM-08, BR-GAM-09, AC-GAM-03)", () => {
  const [from, to] = ["2026-11-27", "2026-12-24"];
  const days = (count: number, make: (ago: number) => Partial<BodyDay>): BodyDay[] => Array.from({ length: count }, (_, ago) => ({ date: addDays(to, -ago), ctl: null, restingHr: null, weightKg: null, ...make(ago) }));
  const proof = (body: BodyDay[], rides: Parameters<typeof buildProof>[0]["rides"] = [], wantsWeight = false) => buildProof({ from, to, body, rides, wantsWeight });

  test("4 minggu data → minggu pertama dibanding terakhir; kurang dari itu → tanpa klaim", () => {
    const { proofs, missing } = proof(days(28, (ago) => ({ ctl: 40 - ago / 3, restingHr: 55, weightKg: 70 })));
    expect(proofs).toEqual([{ kind: "kebugaran", from: 32, to: 39, trend: "naik", bpm: null }, { kind: "hr_istirahat", from: 55, to: 55, trend: "tetap", bpm: null }]);
    expect(missing).toEqual(["kecepatan"]); // berat tidak disebut: bukan targetnya
    expect(proof(days(21, () => ({ ctl: 40 }))).missing).toContain("kebugaran");
  });
  test("berat badan hanya untuk target turun berat", () => {
    expect(proof(days(28, (ago) => ({ weightKg: 70 + ago / 10 })), [], true).proofs).toEqual([{ kind: "berat", from: 72.4, to: 70.3, trend: "turun", bpm: null }]);
  });
  test("kecepatan di detak yang sama: minimal 3 ride di tiap sisi, detak lain tidak ikut", () => {
    const before = [1, 8, 15].map((ago) => ({ date: addDays(from, -ago), kmh: 22, bpm: 138 }));
    const after = [0, 7, 14].map((ago) => ({ date: addDays(to, -ago), kmh: 24.5, bpm: 140 }));
    expect(proof([], [...before, ...after]).proofs).toEqual([{ kind: "kecepatan", from: 22, to: 24.5, trend: "naik", bpm: 140 }]);
    expect(proof([], [...before.slice(1), ...after]).proofs).toEqual([]);
    expect(proof([], [...before.map((paced) => ({ ...paced, bpm: 150 })), ...after]).proofs).toEqual([]);
  });
  test("lama tidak gowes: kebugaran sebelum jeda dibanding sekarang; berhenti disebut seminggu setelah kembali", () => {
    const body = days(60, (ago) => ({ ctl: 20 + ago / 2 }));
    expect(findFitnessDrop([addDays(to, -42)], body, to, 14)).toEqual({ from: 41, to: 20 });
    expect(findFitnessDrop([addDays(to, -45), addDays(to, -3)], body, to, 14)).toEqual({ from: 43, to: 20 });
    expect(findFitnessDrop([addDays(to, -45), addDays(to, -10), addDays(to, -1)], body, to, 14)).toBeNull();
    expect(findFitnessDrop([addDays(to, -13)], body, to, 14)).toBeNull();
    expect(findFitnessDrop([], body, to, 14)).toBeNull();
  });
});
