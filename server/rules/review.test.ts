import { describe, expect, test } from "vitest";
import { runInLanguage } from "../i18n";
import type { Flag, Label, Rpe } from "./compliance";
import type { SessionKind } from "./program";
import { chooseReview, followUp, HEAVY_CAUSES, type HeavyCause, type PastRide, readPattern, renderReview, type ReviewChoice, type ReviewFacts } from "./review";
import { buildDetails } from "./review-detail";
import { REVIEW_LINES } from "./review-lines";

const CONFIG = { marker_min: 3, slow_start_min: 10, hilly_m_per_km: 10, short_sleep_h: 6, late_hour: 22, repeat_window: 8, heavy_bike_kg: 13, cause_max_age_days: 21, history_min_rides: 3 };
const LIMIT = 138;
/** [sampai menit, detak] → detak tiap menit. */
const beats = (...parts: [number, number][]) => parts.flatMap(([to, bpm], i) => Array<number>(to - (parts[i - 1]?.[0] ?? 0)).fill(bpm));

type Ride = { kind?: SessionKind | null; plan?: number; bpm: number[]; hr?: boolean; mtb?: boolean; rpe?: Rpe | null; climbM?: number | null; heatC?: number | null; sleepMin?: number | null; endMin?: number; blockPct?: number; flags?: Flag[]; soFar?: boolean; next?: ReviewFacts["next"]; past?: PastRide[]; history?: ReviewChoice[]; isLongest?: boolean; cause?: HeavyCause | null; lastCause?: ReviewFacts["lastCause"]; bikeKg?: number | null };
const NEXT = { date: "2026-12-24", kind: "endurance" as SessionKind, minutes: 60 };

function makeFacts({ kind = "endurance", plan = 60, bpm, hr = true, mtb = false, rpe = null, climbM = 90, heatC = 28, sleepMin = 420, endMin = 430, blockPct, flags = [], soFar = false, next = NEXT, past = [], history = [], isLongest = false, cause = null, lastCause = null, bikeKg = null }: Ride): ReviewFacts {
  const minutes = bpm.length;
  const hard = kind === "tempo" || kind === "interval";
  const aboveMin = bpm.filter((value) => value > LIMIT).length;
  const zonePct = !hr || mtb ? null : hard ? blockPct ?? 80 : Math.floor(((minutes - aboveMin) / minutes) * 100);
  const durationOk = minutes / plan >= 0.8;
  const zoneOk = zonePct === null ? null : zonePct >= 70;
  const otherOk = mtb ? rpe !== null && (rpe === "ringan" || rpe === "pas") : zoneOk ?? durationOk;
  const label: Label = durationOk && otherOk ? "sesuai" : durationOk || otherOk ? "sebagian" : "belum_sesuai";
  const isShown = hr && !mtb;
  return {
    session: kind && { label, kind, hard, planMin: plan, riddenMin: minutes, durationOk, zonePct, zoneOk, zoneTarget: hard ? 3 : 2 },
    flags: [...flags, ...(mtb ? ["mtb_pergelangan" as const] : hr ? [] : ["tanpa_hr" as const])],
    ride: { minutes, km: minutes / 3, load: 45, zoneMin: isShown ? [0, minutes - aboveMin, aboveMin, 0, 0] : null, recording: null, rpe },
    day: [{ isThis: true, part: "pagi", minutes, gapMin: null, aboveZoneMin: isShown && !hard ? aboveMin : null }],
    soFar, zoneOkPct: 70, pattern: isShown && !hard ? readPattern(bpm, LIMIT, CONFIG.marker_min) : null, climbM, heatC, hotC: 32, sleepMin, startMin: 370, endMin,
    week: { rides: 2, minutes: minutes + 60, done: 2, planned: 3 }, past, isLongest, cause, lastCause, bikeKg, next, history, heard: history[0] ?? null, config: CONFIG,
  };
}
const EASY = beats([60, 130]);
const FAST_START = beats([5, 125], [31, 146], [60, 130]);
const FAST_MIDDLE = beats([14, 127], [45, 147], [60, 134]);
const read = (facts: ReviewFacts, seed = 0) => {
  const choice = chooseReview(facts, seed);
  const text = renderReview(choice, facts);
  if (!text) throw new Error("pilihan sendiri tidak bisa dirangkai");
  return { choice, text, all: Object.values(text).join(" ") };
};

test("pola detak: bagian terpanjang, awal santai, dan empat bagian ride", () => {
  expect(readPattern(FAST_START, LIMIT, 3)).toMatchObject({ aboveMin: 26, easyStartMin: 5, longest: { from: 6, to: 31 }, firstRise: 6, easyEndMin: 29 });
  expect(readPattern(EASY, LIMIT, 3)).toMatchObject({ aboveMin: 0, easyStartMin: 60, longest: null, firstRise: null, easyEndMin: 60, quarters: [{ from: 1, to: 15, bpm: 130, aboveMin: 0 }, {}, {}, { from: 46, to: 60 }] });
  expect(readPattern([130, 150, 150, 130, 130], LIMIT, 3).longest).toBeNull(); // dua menit belum disebut
  expect(readPattern([null, null, 150, 150, 150], LIMIT, 3).quarters[0]?.bpm).toBeNull();
});

/** Tiga bulan yang berantakan: berhasil, kelewat berat, terpotong, tanpa detak, bebas, sesi berat. */
function simulate(plan: (i: number) => Ride) {
  const history: ReviewChoice[] = [];
  const past: PastRide[] = [];
  return Array.from({ length: 30 }, (_, i) => {
    const ride = plan(i);
    const facts = makeFacts({ ...ride, history: [...history], past: past.map((item) => ({ ...item, daysAgo: item.daysAgo + 2 })) });
    const result = read(facts, i);
    history.unshift(result.choice);
    past.forEach((item) => (item.daysAgo += 2));
    if (facts.session) past.unshift({ date: "2026-12-01", daysAgo: 0, kind: facts.session.kind, minutes: facts.ride.minutes, climbM: facts.climbM, aboveMin: facts.pattern?.aboveMin ?? null, easyPct: facts.session.zonePct });
    return { ...result, facts };
  });
}
const RPES: (Rpe | null)[] = ["pas", null, "ringan", "berat"];
const MIXED = (i: number): Ride => {
  const rides: Ride[] = [
    { bpm: EASY }, { bpm: FAST_START }, { kind: "ride_panjang", plan: 90, bpm: beats([88 + i, 131]) }, { bpm: beats([41, 129]) }, { bpm: FAST_MIDDLE, climbM: 320, heatC: 35, flags: ["panas"] },
    { bpm: EASY, hr: false }, { kind: null, bpm: beats([18, 131], [25, 145], [38, 132]) }, { kind: "tempo", bpm: beats([60, 150]), blockPct: i % 2 ? 82 : 55 }, { bpm: EASY, climbM: 290 },
  ];
  return { ...rides[i % rides.length] ?? { bpm: EASY }, rpe: RPES[i % RPES.length], next: { ...NEXT, kind: (["endurance", "ride_panjang", "tempo"] as const)[i % 3] ?? "endurance" } };
};

describe("30 ride berurutan (syarat audit ulasan-ride.md)", () => {
  test.each<[string, (i: number) => Ride]>([
    ["campuran", MIXED], ["selalu berhasil", (i) => ({ bpm: EASY, rpe: RPES[i % 3], next: { ...NEXT, kind: i % 2 ? "ride_panjang" : "endurance" } })], ["selalu berhasil tanpa rasa", () => ({ bpm: beats([20, 130], [24, 141], [62, 131]) })],
  ])("%s: tidak ada kalimat yang sama dalam 8 ulasan, sudutnya selalu berganti", (_name, plan) => {
    const reviews = simulate(plan);
    reviews.forEach(({ choice, facts }, i) => {
      const recent = reviews.slice(Math.max(0, i - 8), i).flatMap((review) => review.choice.lines);
      expect(choice.lines.filter((id) => recent.includes(id)), `ulasan ${i + 1}`).toEqual([]);
      const before = reviews[i - 1]?.choice;
      if (!before) return;
      expect(choice.angle, `sudut ulasan ${i + 1}`).not.toBe(before.angle);
      if (followUp(facts)?.status === "berhasil") expect(choice.advice, `saran ulasan ${i + 1}`).not.toBe(before.advice);
    });
  });

  test("masalah yang sama terus-menerus: sarannya tetap cocok, dan kalimat yang diulang adalah yang paling lama", () => {
    const reviews = simulate(() => ({ bpm: FAST_START, rpe: "pas" }));
    for (const [i, { choice, text }] of reviews.entries()) {
      expect(["mulai_pelan", "ngobrol", "tahan"]).toContain(choice.advice);
      expect(text.assessment).not.toBe(reviews[i - 1]?.text.assessment);
      expect(text.improve).not.toBe(reviews[i - 1]?.text.improve);
    }
  });
});

const SPARSE_RIDES: Ride[] = [{ bpm: EASY }, { bpm: FAST_START }, { bpm: FAST_MIDDLE }, { bpm: beats([40, 130]) }, { bpm: beats([40, 146]) }, { bpm: EASY, hr: false }, { bpm: EASY, mtb: true }, { bpm: EASY, hr: false, flags: ["tanpa_zona"] }, { kind: null, bpm: EASY }, { kind: null, bpm: EASY, hr: false }, { kind: "tempo", bpm: EASY }, { kind: "tempo", bpm: EASY, blockPct: 40 }, { kind: "interval", bpm: beats([40, 150]) }, { bpm: beats([20, 130]), soFar: true }];
test.each(SPARSE_RIDES.map((ride, r) => ({ r, ride })))("data yang tidak ada tidak pernah disebut, di kedua bahasa: ride $r", ({ r, ride }) => {
  for (const rpe of [...RPES, "sangat_berat" as const]) for (const next of [NEXT, null, { ...NEXT, kind: "tempo" as const }]) for (let seed = 0; seed < 12; seed++) {
    const facts = makeFacts({ ...ride, rpe, next, climbM: null, heatC: null, sleepMin: null });
    for (const language of ["id", "en"] as const) {
      const { all } = runInLanguage(language, () => read(facts, seed));
      const at = `ride ${r}, ${rpe}, ${next?.kind}, ${language}: ${all}`;
      expect(all, at).not.toMatch(/\{|\}|null|undefined|NaN|°C|menanjak \d|\d+ m of|kamu tidur|You slept/);
      if (rpe === null) expect(all, at).not.toMatch(/[Kk]amu bilang|[Rr]asanya (?:pas|berat|ringan)|[Yy]ou said|[Ii]t felt (?:hard|right|light)/);
      if (ride.hr === false) expect(all, at).not.toMatch(/zona santai|easy zone|detakmu (?:santai|terjaga)/i);
      if (!next) expect(all, at).not.toMatch(/\b[Hh]ari (?:Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu)|\bon (?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day/);
    }
  }
});

test("tidur hanya disebut bila rasanya berat, dengan kata bisa", () => {
  for (const rpe of ["pas", "ringan", null] as const) for (let seed = 0; seed < 20; seed++) expect(read(makeFacts({ bpm: FAST_START, rpe, sleepMin: 300 }), seed).all).not.toContain("5 jam");
  expect(read(makeFacts({ bpm: FAST_START, rpe: "berat", sleepMin: 300 })).text.assessment).toMatch(/tidur 5 jam, dan itu bisa/);
});

test("saran cocok dengan masalahnya", () => {
  expect(read(makeFacts({ bpm: FAST_START })).choice.advice).toBe("mulai_pelan");
  expect(read(makeFacts({ bpm: FAST_MIDDLE, climbM: 320 })).choice.advice).toBe("gigi");
  expect(read(makeFacts({ bpm: beats([40, 130]) })).choice.advice).toBe("waktu");
  expect(read(makeFacts({ bpm: EASY, hr: false })).choice.advice).toBe("sensor");
  expect(read(makeFacts({ bpm: EASY, endMin: 23 * 60 + 42 })).text.improve).toContain("23.42");
});

test("persen tidak ditulis bila lonjakan atau panas dimaafkan", () => {
  for (let seed = 0; seed < 20; seed++) expect(read(makeFacts({ bpm: EASY, flags: ["lonjakan_ditoleransi"] }), seed).all).not.toContain("%");
});

test("tindak lanjut saran", () => {
  const after = (advice: ReviewChoice["advice"], ride: Ride) => followUp(makeFacts({ ...ride, history: [{ angle: "bagian", advice, lines: ["n1", "b1", "s1"] }] }))?.status;
  expect(followUp(makeFacts({ bpm: EASY }))).toBeNull();
  expect([after("mulai_pelan", { bpm: EASY }), after("mulai_pelan", { bpm: FAST_START }), after("mulai_pelan", { bpm: EASY, hr: false })]).toEqual(["berhasil", "belum", "tidak_terlihat"]);
  expect([after("gigi", { bpm: EASY, climbM: 300 }), after("gigi", { bpm: EASY, climbM: 20 })]).toEqual(["berhasil", "tidak_terlihat"]);
  expect([after("waktu", { bpm: beats([40, 130]) }), after("ngobrol", { kind: null, bpm: EASY }), after("tahan_blok", { bpm: EASY }), after("sensor", { bpm: EASY })]).toEqual(["belum", "menunggu", "menunggu", "berhasil"]);
});

test("sebab ride berat, ingatannya, dan bobot sepeda ikut dipakai", () => {
  for (const cause of HEAVY_CAUSES) {
    const { text } = read(makeFacts({ bpm: FAST_MIDDLE, rpe: "berat", cause }));
    expect(text.assessment, cause).toMatch({ tanjakan: /tanjakan/, teman: /bareng/, semangat: /semangat/, capek: /capek/ }[cause]);
  }
  expect(read(makeFacts({ bpm: FAST_MIDDLE, rpe: "berat", cause: "teman", lastCause: { cause: "teman", daysAgo: 5 } }), 3).all).toMatch(/bareng|teman/);
  expect(read(makeFacts({ bpm: EASY, lastCause: { cause: "semangat", daysAgo: 5 } })).text.assessment).toContain("5 hari sebelumnya");
  expect(read(makeFacts({ bpm: FAST_MIDDLE, climbM: 320, bikeKg: 14.5 })).text.assessment).toContain("14,5 kg");
  expect(read(makeFacts({ bpm: FAST_MIDDLE, climbM: 320, bikeKg: 9 })).all).not.toContain("9 kg");
});

test("pilihan lama yang tidak cocok lagi dengan faktanya tidak dirangkai", () => {
  const { choice } = read(makeFacts({ bpm: EASY, rpe: "pas" }));
  expect(renderReview(choice, makeFacts({ bpm: FAST_START, rpe: "pas" }))).toBeNull();
});

test("tiap kalimat bisa terpilih, dan id-nya unik", () => {
  expect(new Set(REVIEW_LINES.map(({ id }) => id)).size).toBe(REVIEW_LINES.length);
  for (const { id, part, text } of REVIEW_LINES) expect(text.match(/[.?!](?:\s|$)/g)?.length ?? 0, id).toBeGreaterThanOrEqual(part === "bagus" ? 1 : 2);
});

test.each(HEAVY_CAUSES)("jawaban sebab selalu ditanggapi, apa pun keadaannya: %s", (cause) => {
  const said = { tanjakan: /tanjakan/, teman: /bareng|teman/, semangat: /semangat/i, capek: /capek/ }[cause];
  const rides: Ride[] = [{ bpm: FAST_MIDDLE, climbM: 640, heatC: 34, sleepMin: 290 }, { bpm: EASY, sleepMin: 290 }, { kind: null, bpm: EASY }, { kind: null, bpm: FAST_MIDDLE, climbM: 640 }, { bpm: EASY, hr: false }, { bpm: EASY, mtb: true }, { bpm: beats([40, 130]), endMin: 23 * 60 + 40 }];
  for (const [r, ride] of rides.entries()) for (let seed = 0; seed < 8; seed++) expect(read(makeFacts({ ...ride, rpe: "berat", cause }), seed).text.assessment, `ride ${r}`).toMatch(said);
});

test("ride dengan data paling sedikit tetap punya ulasan", () => {
  const rides: Ride[] = [{ bpm: beats([20, 130]), hr: false }, { bpm: beats([20, 130]) }, { bpm: beats([20, 130]), mtb: true }, { kind: "tempo", bpm: beats([20, 150]) }, { kind: "tempo", bpm: beats([20, 130]), blockPct: 0 }, { kind: "interval", bpm: EASY, blockPct: 0 }, { bpm: beats([60, 150]) }, { bpm: EASY, hr: false }, { kind: null, bpm: beats([5, 150]), hr: false }, { bpm: beats([5, 130]), hr: false, soFar: true }];
  for (const [r, ride] of rides.entries()) for (const rpe of [null, "pas", "sangat_berat"] as const) for (let seed = 0; seed < 10; seed++) {
    const facts = makeFacts({ ...ride, rpe, next: null, climbM: null, heatC: null, sleepMin: null });
    expect(read({ ...facts, week: { rides: 1, minutes: facts.ride.minutes, done: 0, planned: 1 } }, seed).all, `ride ${r}`).not.toMatch(/\b0% (?:dari waktu blokmu sudah kena|waktumu yang santai)/);
  }
});

test("yang tidak benar tidak pernah ditulis", () => {
  const past = (minutes: number): PastRide[] => [{ date: "2026-12-10", daysAgo: 5, kind: "endurance", minutes, climbM: 50, aboveMin: 0, easyPct: 100 }];
  const every = (ride: Ride, change: (facts: ReviewFacts) => ReviewFacts = (facts) => facts) => Array.from({ length: 120 }, (_, seed) => read(change(makeFacts(ride)), seed).all).join("\n");
  expect(every({ bpm: EASY, past: past(120) })).not.toMatch(/nggak banyak|konsisten/);
  expect(every({ bpm: beats([10, 146], [60, 130]), past: past(120) })).not.toContain("Dari segi waktu kamu konsisten");
  expect(every({ bpm: beats([50, 130], [60, 146]) })).not.toContain("lalu turun lagi");
  expect(every({ bpm: beats([40, 146], [60, 130]) })).not.toContain("Awalnya masih aman");
  expect(every({ bpm: EASY, flags: ["lonjakan_ditoleransi"] })).not.toContain("nggak pernah keluar");
  expect(every({ bpm: EASY, rpe: "sangat_berat" })).not.toContain("dalam keadaan siap");
  expect(every({ bpm: EASY, flags: ["panas"], heatC: 26 })).not.toContain("°C");
  expect(every({ bpm: EASY, climbM: 640, flags: ["panas"], heatC: 35 }, (facts) => ({ ...facts, day: [...facts.day, ...facts.day] }))).not.toMatch(/°C|640 m/);
});

test("saran yang belum bisa dibaca sebelum ride ini tidak disebut", () => {
  const facts = makeFacts({ bpm: EASY, history: [{ angle: "bagian", advice: "mulai_pelan", lines: ["n1", "b1", "s1"] }] });
  expect(read(facts).choice.angle).toBe("saran");
  expect(followUp({ ...facts, heard: null })).toBeNull();
  for (let seed = 0; seed < 40; seed++) expect(read({ ...facts, heard: null }, seed).text.assessment).not.toMatch(/[Ss]aranku|aku minta/);
});

test("BR-INS-09: jam kecepatan dan detak bergeser → tanjakan tidak disebut sebagai sebab detak naik, di semua giliran kalimat", () => {
  const climbing = makeFacts({ bpm: FAST_MIDDLE, climbM: 320, rpe: "berat", cause: "tanjakan", bikeKg: 15 });
  const openings = (facts: ReviewFacts) => Array.from({ length: 40 }, (_, seed) => read(facts, seed).choice.lines[0]);
  const climbLines = new Set(REVIEW_LINES.filter(({ when }) => when.includes("menanjak") || when.includes("detak_sejajar")).map(({ id }) => id));
  expect(openings(climbing).some((id) => climbLines.has(id))).toBe(true);
  const shifted = { ...climbing, isPauseShifted: true };
  expect(openings(shifted).some((id) => climbLines.has(id))).toBe(false);
  expect(openings({ ...shifted, cause: null }).some((id) => climbLines.has(id))).toBe(false);
  expect(buildDetails(shifted, 80).flatMap(({ rows }) => rows.map(({ note }) => note)).join(" ")).not.toContain("tanjakan");
});
