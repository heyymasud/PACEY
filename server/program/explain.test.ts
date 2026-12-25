import { expect, test } from "vitest";
import type { Constraints } from "../rules/program";
import { templateWeek } from "./explain";

const LIMITS: Constraints = {
  phase: "fondasi", cycleNo: 1, weekInCycle: 1, recoveryWeek: false, blockedBy: null, firstWeekday: 3, maxMinutes: [0, 0, 0, 60, 60, 60, 0], longRideWeekday: 5, longRideMaxMin: 60,
  maxHardSessions: 0, allowsInterval: false, easyDays: [], events: [], previousDayHard: false, maxLoad: 200, prioritizeZone2: true, loadPerHour: { 1: 30, 2: 50, 3: 70, 4: 90 }, notes: [],
};

test("beban minggu ini sudah habis → penjelasan istirahat, bukan janji lebih banyak gowes", () => {
  const { explanation, sessions } = templateWeek({ ...LIMITS, maxLoad: 0, notes: ["ride_panjang_terbatas"] }, null);
  expect(sessions.every(({ kind }) => kind === "istirahat")).toBe(true);
  expect(explanation).toContain("batas beban aman");
  expect(explanation).not.toMatch(/lebih banyak|diperbanyak|Ride panjang/);
});

test("minggu yang berisi sesi dijelaskan dari fasenya; minggu tanpa hari dari jadwalnya", () => {
  expect(templateWeek(LIMITS, null).explanation).toMatch(/membangun fondasi.*Gowes santai diperbanyak/);
  expect(templateWeek({ ...LIMITS, maxMinutes: [0, 0, 0, 0, 0, 0, 0], notes: ["tanpa_hari"] }, null).explanation).toContain("Tidak ada hari yang bisa dipakai gowes");
});
