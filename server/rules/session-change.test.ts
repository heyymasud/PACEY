import { expect, test } from "vitest";
import { SESSION_LIBRARY } from "./program-validate";
import { checkPlacement, checkReplacement, type PlacedSession, proposeReplacement, REPLACE_REASONS } from "./session-change";

const placed = (date: string, kind: PlacedSession["kind"], durationMin = 60): PlacedSession => ({ id: date, date, kind, durationMin });
const free = () => 120;

test("AC-PRG-05: berat di samping berat ditolak, juga lewat batas minggu", () => {
  const moved = placed("2026-12-24", "tempo");
  const [violation] = checkPlacement([placed("2026-12-23", "interval"), moved], [moved], free);
  expect(violation).toMatchObject({ rule: "BR-PRG-02", message: expect.stringContaining("dua sesi berat berurutan") });
  const sunday = placed("2026-12-27", "tempo");
  expect(checkPlacement([sunday, placed("2026-12-28", "tempo")], [sunday], free)).toHaveLength(1);
  expect(checkPlacement([placed("2026-12-22", "interval"), moved], [moved], free)).toEqual([]);
});

test("BR-PRG-09: hari tidak bisa dan durasi melebihi batas; istirahat selalu muat", () => {
  const moved = placed("2026-12-24", "endurance", 60);
  expect(checkPlacement([moved], [moved], () => 0)[0]).toMatchObject({ rule: "BR-PRG-09", message: expect.stringContaining("tidak bisa") });
  expect(checkPlacement([moved], [moved], () => 45)[0]).toMatchObject({ rule: "BR-PRG-09", message: expect.stringContaining("45 menit") });
  expect(checkPlacement([moved], [moved], () => 60)).toEqual([]);
  const rest = placed("2026-12-24", "istirahat", 0);
  expect(checkPlacement([rest], [rest], () => 0)).toEqual([]);
});

test("setiap usulan pengganti lolos validasi dan lebih ringan", () => {
  for (const kind of ["pemulihan", "endurance", "ride_panjang", "tempo", "interval"] as const) {
    for (const durationMin of [SESSION_LIBRARY[kind].min, 45, 90, 180].filter((m) => m >= SESSION_LIBRARY[kind].min && m <= SESSION_LIBRARY[kind].max)) {
      for (const reason of REPLACE_REASONS) {
        const original = placed("2026-12-24", kind, durationMin);
        const proposal = proposeReplacement(original, reason);
        expect(checkReplacement(original, proposal, [], () => durationMin), `${kind} ${durationMin} ${reason}`).toEqual([]);
        expect(proposal.kind !== kind || proposal.durationMin < durationMin).toBe(true);
      }
    }
  }
});

test("alasan menentukan pengganti", () => {
  expect(proposeReplacement({ kind: "tempo", durationMin: 60 }, "capek")).toMatchObject({ kind: "pemulihan", durationMin: 45, zoneTarget: 1 });
  expect(proposeReplacement({ kind: "ride_panjang", durationMin: 120 }, "waktu")).toMatchObject({ kind: "ride_panjang", durationMin: 70, zoneTarget: 2 });
  expect(proposeReplacement({ kind: "tempo", durationMin: 60 }, "nyeri")).toMatchObject({ kind: "istirahat", durationMin: 0 });
});

test("BR-PRG-14: pengganti yang lebih berat atau lebih lama ditolak", () => {
  const original = placed("2026-12-24", "endurance", 60);
  const heavier = { kind: "tempo" as const, durationMin: 60, zoneTarget: 3, blocks: [{ minutes: 10, zone: 3 as const }], explanation: "" };
  expect(checkReplacement(original, heavier, [], free)).toHaveLength(1);
  expect(checkReplacement(original, { kind: "endurance", durationMin: 75, zoneTarget: 2, blocks: [], explanation: "" }, [], free)).toHaveLength(1);
});
