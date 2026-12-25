import { expect, test } from "vitest";
import { buildConstraints, type ProgramInput, validateWeek } from "../rules/program";
import { AiInvalidOutputError, AiUnavailableError, type GenerateJson } from "./client";
import { DEFAULT_VOICE } from "./voice";
import { buildProgramPrompt, draftWeek, type ProgramFacts } from "./program";

const input: ProgramInput = {
  firstWeekday: 0, historyWeeksAtStart: 10, pastWeeks: [], longRideWeekday: 5, ctl: 30, previousWeekLoad: 200, longestRecentRideMin: 90,
  schedule: [0, 60, 0, 60, 0, 120, 0].map((maxMinutes) => ({ available: maxMinutes > 0, maxMinutes })),
  previousDayHard: false, done: { hardSessions: 0, load: 0 }, goals: ["bugar"], locked: false, paused: false, resume: null, events: [], mainEvent: null,
  config: {
    rampCtlMaxPerWeek: 4, calibrationHistoryWeeks: 4, calibrationWeeks: { ada_riwayat: 1, tanpa_riwayat: 2 }, hardMaxFoundation: 1, hardMaxBuild: 2, recoveryWeekLoadRatio: 0.6,
    foundationWeeks: 4, resumeAfterPause: [{ max_days: null, ratio: 0.5 }], loadPerHour: { 1: 30, 2: 50, 3: 70, 4: 90 }, longRide: { start_min: 90, growth_ratio: 1.1 },
    event: { taperVolumeCut: 0.41, peakWeeks: 2, miniTaper: { days: 2, max_min: 45 } },
  },
};
const c = buildConstraints(input);
const facts: ProgramFacts = { goals: ["bugar"], recentWeeks: [{ rides: 2, minutes: 120, load: 100 }], lastWeek: null };
const session = (weekday: number, kind: string, durationMin: number, blocks: object[] = []) => ({ weekday, kind, durationMin, blocks, explanation: "Karena bagus." });
const good = { explanation: "Minggu santai.", review: null, sessions: [session(1, "endurance", 60), session(3, "endurance", 60), session(5, "ride_panjang", 90)] };
const hard = { ...good, sessions: [...good.sessions.slice(1), session(1, "tempo", 60, [{ minutes: 10, zone: 3 }])] };

/** AI palsu: jawaban berurutan; galat dilempar. */
function fakeAi(...answers: unknown[]) {
  const prompts: string[] = [];
  const generate: GenerateJson = async ({ user, schema }) => {
    prompts.push(user);
    const answer = answers.shift();
    if (answer instanceof Error) throw answer;
    return schema.parse(answer);
  };
  return { prompts, run: () => draftWeek(facts, c, { userId: null, voice: DEFAULT_VOICE, signal: AbortSignal.timeout(1000), generate }) };
}

test("draf yang lolos dipakai; hari yang tidak disebut menjadi istirahat, zona dari pustaka", async () => {
  const draft = await fakeAi(good).run();
  expect(draft?.sessions.map((s) => s.kind)).toEqual(["istirahat", "endurance", "istirahat", "endurance", "istirahat", "ride_panjang", "istirahat"]);
  expect(draft?.sessions[1]?.zoneTarget).toBe(2);
  expect(validateWeek(draft?.sessions ?? [], c)).toEqual([]);
});

test("AC-PRG-03: pelanggaran dikirim balik satu kali; draf kedua yang benar dipakai", async () => {
  const ai = fakeAi(hard, good);
  expect((await ai.run())?.explanation).toBe("Minggu santai.");
  expect(ai.prompts).toHaveLength(2);
  expect(ai.prompts[1]).toContain("Sesi berat maksimal 0");
});

test("AC-PRG-03: dua kali melanggar atau bukan JSON → null (cadangan), tanpa percobaan ketiga", async () => {
  const ai = fakeAi(hard, new AiInvalidOutputError("bukan JSON"), good);
  expect(await ai.run()).toBeNull();
  expect(ai.prompts).toHaveLength(2);
});

test("minggu tanpa gowes ditolak selama masih ada hari yang bisa dipakai", async () => {
  const ai = fakeAi({ ...good, sessions: [] }, good);
  expect((await ai.run())?.sessions.some((s) => s.kind === "endurance")).toBe(true);
  expect(ai.prompts[1]).toContain("Tidak ada sesi gowes");
});

test("AI mati tidak diulang", async () => {
  await expect(fakeAi(new AiUnavailableError("mati"), good).run()).rejects.toThrow(AiUnavailableError);
});

test.each(["Makan 60 gram karbo.", "Makan 200 kilokalori."])("BR-FUE-03: angka gizi karangan di penjelasan ditolak (%s)", async (explanation) => {
  const ai = fakeAi({ ...good, explanation }, good);
  expect((await ai.run())?.explanation).toBe("Minggu santai.");
  expect(ai.prompts[1]).toContain("angka gizi");
});

test("NFR-PRV-02: isi konteks tepat daftar ini, tidak ada data pribadi", () => {
  expect(Object.keys(JSON.parse(buildProgramPrompt(facts, c))).sort()).toEqual([
    "beban_maksimal", "beban_per_jam_tiap_zona", "catatan", "empat_minggu_terakhir", "fase", "hari", "hari_event", "hari_pertama_boleh_berat", "hari_ride_panjang", "hari_ringan", "kind_yang_boleh", "minggu_dalam_siklus", "minggu_lalu",
    "minggu_pemulihan", "ride_panjang_menit_maksimal", "sesi_berat_maksimal", "target", "utamakan_zona_2",
  ]);
});

test("BR-EVT-02: hari event dan hari ringannya dikirim tanpa nama event; ride panjang tidak ditawarkan minggu itu", () => {
  const prompt = JSON.parse(buildProgramPrompt(facts, buildConstraints({ ...input, events: [{ weekday: 5, isMain: false, load: 50 }] })));
  expect(prompt).toMatchObject({ hari_event: [{ weekday: 5, nama: "Sabtu", jenis: "event latihan" }], hari_ringan: [3, 4, 6] });
  expect(prompt.kind_yang_boleh).not.toContain("ride_panjang");
  expect(prompt.hari_ride_panjang).toBeNull();
});

test("jenis sesi yang boleh mengikuti fase dan batas sesi berat", () => {
  const kinds = (over: Partial<typeof c>) => JSON.parse(buildProgramPrompt(facts, { ...c, ...over })).kind_yang_boleh.slice(4);
  expect(kinds({ phase: "fondasi", maxHardSessions: 0 })).toEqual([]);
  expect(kinds({ phase: "fondasi", maxHardSessions: 1 })).toEqual(["tempo"]);
  expect(kinds({ phase: "bangun", maxHardSessions: 2, allowsInterval: true })).toEqual(["tempo", "interval"]);
});
