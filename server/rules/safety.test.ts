import { describe, expect, test } from "vitest";
import { addDays } from "../time";
import { type BodyDay, evaluateDay, type PastAlert, type SafetyInput } from "./safety";

const TODAY = "2026-12-23";
const config = { formPctMin: -30, baselineDays: 30, baselineMinDays: 14, consecutiveDays: 2, rhrDeltaBpm: 5, sleepMinH: 6, persistDays: 3, seeDoctorAfterDays: 7, symptomFreeDays: 2, easingMaxDays: 7 };
/** 32 hari normal; `changes` menimpa hari ke-n sebelum hari ini. */
const body = (changes: Record<number, Partial<BodyDay>> = {}): BodyDay[] =>
  Array.from({ length: 32 }, (_, ago) => ({ date: addDays(TODAY, -ago), sleepH: 7, restingHr: 55, illness: null, ...changes[ago] }));
const evaluate = (input: Partial<SafetyInput> = {}) => evaluateDay({ date: TODAY, days: body(), formPct: -10, easyRideVeryHard: false, rideDates: [], alerts: [], config, ...input });
const past = (count: number, level: string, signals: string[]): PastAlert[] => Array.from({ length: count }, (_, i) => ({ date: addDays(TODAY, -1 - i), level, signals }));

test("semua normal → tanpa peringatan dan tidak ada yang belum diketahui", () => {
  expect(evaluate()).toEqual({ level: null, signals: [], unknown: [], action: null, seeDoctor: false });
});

describe("BR-SAF-01: satu sinyal → Perhatian", () => {
  test("AC-SAF-01: HR istirahat +6 bpm dua hari berturut", () => {
    expect(evaluate({ days: body({ 0: { restingHr: 61 }, 1: { restingHr: 61 } }) })).toMatchObject({ level: "kuning", signals: ["hr_istirahat"], action: "ringankan" });
  });
  test("batas +5 bpm inklusif; satu hari saja belum cukup", () => {
    expect(evaluate({ days: body({ 0: { restingHr: 60 }, 1: { restingHr: 60 } }) }).level).toBe("kuning");
    expect(evaluate({ days: body({ 0: { restingHr: 59 }, 1: { restingHr: 60 } }) }).level).toBeNull();
    expect(evaluate({ days: body({ 0: { restingHr: 70 } }) }).level).toBeNull();
  });
  test("Kesegaran di bawah -30%, tepat -30% belum", () => {
    expect(evaluate({ formPct: -30.1 })).toMatchObject({ level: "kuning", signals: ["kesegaran"] });
    expect(evaluate({ formPct: -30 }).level).toBeNull();
  });
  test("tidur kurang dari 6 jam dua malam, tepat 6 jam belum", () => {
    expect(evaluate({ days: body({ 0: { sleepH: 5.9 }, 1: { sleepH: 5 } }) })).toMatchObject({ level: "kuning", signals: ["tidur"] });
    expect(evaluate({ days: body({ 0: { sleepH: 6 }, 1: { sleepH: 5 } }) }).level).toBeNull();
  });
  test("rasa ride sangat berat di sesi santai", () => {
    expect(evaluate({ easyRideVeryHard: true })).toMatchObject({ level: "kuning", signals: ["ride_berat"] });
  });
});

describe("BR-SAF-02: Istirahat", () => {
  test("AC-SAF-02: tidur kurang dua malam dan Kesegaran -35%", () => {
    expect(evaluate({ formPct: -35, days: body({ 0: { sleepH: 5 }, 1: { sleepH: 5 } }) })).toMatchObject({ level: "oranye", signals: ["kesegaran", "tidur"], action: "istirahat", seeDoctor: false });
  });
  test("satu sinyal yang sama bertahan 3 hari", () => {
    expect(evaluate({ formPct: -35, alerts: past(1, "kuning", ["kesegaran"]) }).level).toBe("kuning");
    expect(evaluate({ formPct: -35, alerts: past(2, "kuning", ["kesegaran"]) }).level).toBe("oranye");
    expect(evaluate({ formPct: -35, alerts: past(2, "kuning", ["tidur"]) }).level).toBe("kuning");
  });
  test("AC-SAF-04: Istirahat 8 hari → periksa dokter; 7 hari belum; terputus dihitung ulang", () => {
    const tired = { formPct: -40, easyRideVeryHard: true };
    expect(evaluate({ ...tired, alerts: past(7, "oranye", ["kesegaran"]) }).seeDoctor).toBe(true);
    expect(evaluate({ ...tired, alerts: past(6, "oranye", ["kesegaran"]) }).seeDoctor).toBe(false);
    expect(evaluate({ ...tired, alerts: past(8, "oranye", ["kesegaran"]).filter((_, i) => i !== 2) }).seeDoctor).toBe(false);
  });
});

describe("EC-DAT-07: data jarang tidak memicu peringatan dan tidak dianggap aman", () => {
  test("tanpa data sama sekali", () => {
    expect(evaluate({ days: [], formPct: null })).toEqual({ level: null, signals: [], unknown: ["kesegaran", "hr_istirahat", "tidur"], action: null, seeDoctor: false });
  });
  test("tidur hanya tercatat hari ini, dan pendek: belum diketahui", () => {
    expect(evaluate({ days: [{ date: TODAY, sleepH: 4, restingHr: null, illness: null }] })).toMatchObject({ level: null, unknown: ["hr_istirahat", "tidur"] });
  });
  test("HR istirahat tinggi tetapi baseline kurang dari 14 hari", () => {
    const high = { 0: { restingHr: 80 }, 1: { restingHr: 80 } };
    expect(evaluate({ days: body(high).slice(0, 2 + 13) })).toMatchObject({ level: null, unknown: ["hr_istirahat"] });
    expect(evaluate({ days: body(high).slice(0, 2 + 14) }).level).toBe("kuning");
  });
  test("baseline cukup, tetapi HR istirahat kemarin kosong", () => {
    expect(evaluate({ days: body({ 0: { restingHr: 80 }, 1: { restingHr: null } }) })).toMatchObject({ level: null, unknown: ["hr_istirahat"] });
  });
  test("hari yang sedang dinilai tidak ikut menaikkan baseline", () => {
    const days = body({ 0: { restingHr: 60 }, 1: { restingHr: 60 } }).slice(0, 16);
    expect(evaluate({ days }).signals).toEqual(["hr_istirahat"]);
  });
});

test("rasa ride kemarin belum diisi → belum diketahui, bukan aman", () => {
  expect(evaluate({ easyRideVeryHard: null })).toMatchObject({ level: null, unknown: ["ride_berat"] });
});

describe("BR-SAF-05: sakit", () => {
  const sick = (ago: number, illness: "berat" | "pilek" = "berat", rideDates: string[] = []) => evaluate({ days: body({ [ago]: { illness } }), rideDates });
  test("demam → istirahat sampai 48 jam bebas gejala, lalu ringan sampai ride pertama selesai, paling lama 7 hari", () => {
    expect(sick(0)).toMatchObject({ level: "oranye", signals: ["sakit"], action: "istirahat" });
    expect(sick(1)).toMatchObject({ level: "oranye", action: "istirahat" });
    expect(sick(2)).toMatchObject({ level: "kuning", signals: ["mulai_ringan"], action: "ringankan" });
    expect(sick(8)).toMatchObject({ level: "kuning", signals: ["mulai_ringan"] });
    expect(sick(9).level).toBeNull();
    expect(sick(3, "berat", [addDays(TODAY, -1)]).level).toBeNull(); // sudah ride setelah pulih
    expect(sick(3, "berat", [addDays(TODAY, -2)]).level).toBe("kuning"); // ride saat masih masa istirahat tidak dihitung
    expect(sick(2, "berat", [TODAY]).level).toBe("kuning"); // ride hari ini tidak mengubah penilaian hari ini
  });
  test("pilek → hanya sesi santai, selama check-in hari itu", () => {
    expect(sick(0, "pilek")).toMatchObject({ level: "kuning", signals: ["pilek"], action: "hanya_santai" });
    expect(sick(1, "pilek").level).toBeNull();
    expect(evaluate({ days: body({ 0: { illness: "pilek" } }), alerts: past(3, "kuning", ["pilek"]) }).level).toBe("kuning");
  });
  test("pilek sehari setelah demam tetap istirahat; pilek dengan tanda lelah → istirahat", () => {
    expect(evaluate({ days: body({ 0: { illness: "pilek" }, 1: { illness: "berat" } }) }).action).toBe("istirahat");
    expect(evaluate({ days: body({ 0: { illness: "pilek" } }), formPct: -35 }).level).toBe("oranye");
  });
});
