import { expect, test } from "vitest";
import { createT } from "@/shared/i18n";
import { currentStage, describeCarbLoad, describeClimb, describeReadiness, describeResult, formatDuration, profileLine } from "./event-texts";

const t = createT("id");

test("lama ride", () => {
  expect([310, 300, 45].map((minutes) => formatDuration(t, minutes))).toEqual(["5 jam 10 menit", "5 jam", "45 menit"]);
});

test("BR-EVT-04: kesiapan menyebut angkanya, dan tidak menebak tanpa data", () => {
  expect(describeReadiness(t, { status: "terlalu_singkat", ctl: 20.4, neededCtl: 36, shorterKm: 75, earliestDate: null })).toEqual({ title: "Waktunya terlalu singkat", text: "Kebugaranmu 20. Untuk event ini kira-kira perlu 36, dan itu belum tercapai dengan kenaikan yang aman." });
  expect(describeReadiness(t, { status: "cukup", ctl: 31, neededCtl: 36 }).text).toContain("tercapai dengan kenaikan yang aman");
  expect(describeReadiness(t, { status: "cukup", ctl: 40, neededCtl: 36 }).text).toContain("sudah di sana");
  expect(describeReadiness(t, { status: "tidak_diketahui", neededCtl: 36 }).text).not.toMatch(/\d/);
});

test("tahap yang sedang berjalan", () => {
  const road = [{ stage: "latihan" as const, date: "2026-12-22" }, { stage: "taper" as const, date: "2027-01-05" }, { stage: "event" as const, date: "2027-01-12" }];
  expect(["2026-12-22", "2027-01-04", "2027-01-05"].map((today) => currentStage(road, today)?.stage)).toEqual(["latihan", "latihan", "taper"]);
});

test("profil: ujung ke ujung, tertinggi di atas; rute datar tidak membagi dengan nol", () => {
  expect(profileLine([{ km: 0, m: 100 }, { km: 5, m: 300 }, { km: 10, m: 200 }])).toEqual({ points: [[0, 40], [50, 0], [100, 20]], low: 100, high: 300 });
  expect(profileLine([{ km: 0, m: 5 }, { km: 1, m: 5 }]).points).toEqual([[0, 20], [100, 20]]);
  expect(describeClimb(t, { fromKm: 32, toKm: 36.2, gainM: 210, gradePct: 5 })).toBe("Km 32–36,2: naik 210 m, rata-rata 5%");
});

test("BR-EVT-06: porsi untuk Standar, gram untuk Terlatih, per kg bila beratnya belum diisi", () => {
  const trained = { kind: "gram" as const, gPerKg: [10, 12] as [number, number], hours: [36, 48] as [number, number] };
  expect(describeCarbLoad(t, { kind: "porsi", extraPortions: 2 })).toMatch(/^Tambah 2 porsi/);
  expect(describeCarbLoad(t, { ...trained, gramsPerDay: [680, 820] })).toMatch(/^Kira-kira 680–820 g karbo per hari, selama 36–48 jam/);
  expect(describeCarbLoad(t, { ...trained, gramsPerDay: null })).toMatch(/^10–12 g karbo per kg/);
});

test("FR-EVT-06: hasil event", () => {
  const result = { rideId: "1", minutes: 310, km: 101.2, isFinished: true, pacing: { highMin: 73, isTooHard: true } };
  expect(describeResult(t, result, 300)).toEqual({ title: "Selesai 101,2 km dalam 5 jam 10 menit", compare: "Perkiraan untuk seluruh rute: 5 jam.", pacing: "73 menit di zona tinggi, lebih lama dari yang disarankan. Lain kali mulai lebih pelan." });
  expect(describeResult(t, { ...result, isFinished: false, pacing: null }, 300)).toMatchObject({ title: "101,2 km dalam 5 jam 10 menit", pacing: expect.stringContaining("belum bisa dinilai") as string });
});
