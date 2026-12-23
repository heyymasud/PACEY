import { describe, expect, test } from "vitest";
import { adjustForSafety, easeAfterHardRide, isHardFreeRide, type OpenDay, placeMissed } from "./adjust";
import type { SessionKind } from "./program";
import type { SafetyEvaluation } from "./safety";
import type { PlacedSession } from "./session-change";

const evaluation = (action: SafetyEvaluation["action"], signals: SafetyEvaluation["signals"] = ["tidur"]): SafetyEvaluation => ({ level: "kuning", signals, unknown: [], action, seeDoctor: false });
const adjust = (kind: SessionKind, durationMin: number, action: SafetyEvaluation["action"]) => adjustForSafety({ kind, durationMin }, evaluation(action), 0.7);

describe("BR-SAF-01/02: sesi hari ini", () => {
  test("Perhatian: berat → santai berdurasi sama", () => {
    expect(adjust("tempo", 60, "ringankan")).toMatchObject({ kind: "endurance", durationMin: 60, zoneTarget: 2, blocks: [] });
  });
  test("Perhatian: santai dipersingkat ke sekitar 70%", () => {
    expect(adjust("endurance", 90, "ringankan")).toMatchObject({ kind: "endurance", durationMin: 65 });
    expect(adjust("ride_panjang", 120, "ringankan")).toMatchObject({ kind: "ride_panjang", durationMin: 85 });
    expect(adjust("endurance", 45, "ringankan")).toMatchObject({ kind: "pemulihan", durationMin: 30 });
  });
  test("Istirahat: sesi apa pun menjadi istirahat", () => {
    for (const kind of ["tempo", "endurance", "pemulihan"] as const) expect(adjust(kind, 45, "istirahat")).toMatchObject({ kind: "istirahat", durationMin: 0 });
  });
  test("BR-SAF-05: pilek hanya mengubah sesi berat", () => {
    expect(adjust("interval", 60, "hanya_santai")).toMatchObject({ kind: "endurance", durationMin: 60 });
    expect(adjust("ride_panjang", 120, "hanya_santai")).toBeNull();
  });
  test("tidak ada yang perlu diubah", () => {
    expect(adjust("tempo", 60, null)).toBeNull();
    expect(adjust("pemulihan", 30, "ringankan")).toBeNull();
    expect(adjust("istirahat", 0, "istirahat")).toBeNull();
  });
});

describe("BR-PRG-05: sesi berat terlewat", () => {
  const session = (id: string, day: number, kind: SessionKind, durationMin = 60): PlacedSession => ({ id, date: `2026-12-${day}`, kind, durationMin });
  const open = (...days: [number, number][]): OpenDay[] => days.map(([day, maxMinutes]) => ({ date: `2026-12-${day}`, maxMinutes }));
  const missed = [session("sel", 22, "tempo")];

  test("AC-PRG-04: Tempo Selasa → Kamis yang kosong", () => {
    expect(placeMissed(missed, [session("rab", 23, "endurance")], open([23, 60], [24, 60], [25, 60]))).toEqual([{ missedId: "sel", date: "2026-12-24" }]);
  });
  test("hari istirahat boleh dipakai", () => {
    expect(placeMissed(missed, [session("rab", 23, "istirahat", 0)], open([23, 60]))).toEqual([{ missedId: "sel", date: "2026-12-23" }]);
  });
  test("BR-PRG-02: tidak menempel sesi berat lain, termasuk Senin minggu depan", () => {
    expect(placeMissed(missed, [session("jum", 25, "interval")], open([24, 60], [26, 60], [27, 60]))).toEqual([{ missedId: "sel", date: "2026-12-27" }]);
    expect(placeMissed(missed, [session("jum", 25, "interval"), session("sen", 28, "tempo")], open([24, 60], [26, 60], [27, 60]))).toEqual([]);
  });
  test("BR-PRG-09: hari yang waktunya kurang dilewati; tidak ada slot → dilewati", () => {
    expect(placeMissed(missed, [], open([24, 45], [25, 0]))).toEqual([]);
  });
  test("sesi santai yang terlewat tidak dikejar, dan dua sesi berat tidak ditaruh berurutan", () => {
    expect(placeMissed([session("sel", 22, "endurance")], [], open([24, 60]))).toEqual([]);
    expect(placeMissed([session("sen", 21, "tempo"), session("rab", 23, "interval")], [], open([24, 60], [25, 60], [26, 60]))).toEqual([{ missedId: "sen", date: "2026-12-24" }, { missedId: "rab", date: "2026-12-26" }]);
  });
});

describe("BR-PRG-06: ride bebas berat", () => {
  const rule = { minLoadRatio: 1, zone3PlusMin: 20 };
  test("dibandingkan dengan sesi berat terkecil minggu itu, inklusif", () => {
    expect(isHardFreeRide({ load: 55, zone3PlusMin: 0 }, [70, 55], rule)).toBe(true);
    expect(isHardFreeRide({ load: 54, zone3PlusMin: 60 }, [70, 55], rule)).toBe(false);
  });
  test("tanpa beban memakai menit Zona 3 ke atas; minggu tanpa sesi berat tidak pernah", () => {
    expect(isHardFreeRide({ load: null, zone3PlusMin: 20 }, [55], rule)).toBe(true);
    expect(isHardFreeRide({ load: null, zone3PlusMin: 19 }, [55], rule)).toBe(false);
    expect(isHardFreeRide({ load: 500, zone3PlusMin: 60 }, [], rule)).toBe(false);
  });
  test("sesi berat berikutnya menjadi santai berdurasi sama", () => {
    expect(easeAfterHardRide({ kind: "tempo", durationMin: 60 })).toMatchObject({ kind: "endurance", durationMin: 60, blocks: [] });
  });
});
