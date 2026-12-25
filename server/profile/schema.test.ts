import { expect, test } from "vitest";
import { goalsSchema, profileSchema, scheduleSchema } from "./schema";

const YEAR = new Date().getFullYear();
const profile = { birthYear: 1990, sex: "pria", weightKg: 70, heightCm: 170, wilayahCode: "31.71.06.1001", bikes: ["road"], vegetarian: false, allergies: [], foodRestrictions: [] };
const day = (maxMinutes: number) => ({ available: maxMinutes > 0, maxMinutes });
const schedule = { days: [0, 60, 0, 60, 0, 120, 0].map(day), longRideWeekday: 5, rideTime: "05:30" };

test("usia di bawah 18 ditolak dengan pesan jelas (BR-SAF-09 = R2)", () => {
  const result = profileSchema.safeParse({ ...profile, birthYear: YEAR - 18 }); // bisa masih 17
  expect(result.error?.issues[0]?.message).toContain("18 tahun");
  expect(profileSchema.safeParse({ ...profile, birthYear: YEAR - 19 }).success).toBe(true);
});

test("pantangan dirapikan: huruf kecil, tanpa ganda", () => {
  expect(profileSchema.parse({ ...profile, allergies: ["Kacang", " kacang ", "susu"] }).allergies).toEqual(["kacang", "susu"]);
});

test("target kedua harus berbeda; persiapan event tersedia (FR-ONB-07)", () => {
  expect(goalsSchema.safeParse({ primary: "bugar", secondary: null }).success).toBe(true);
  expect(goalsSchema.safeParse({ primary: "bugar", secondary: "bugar" }).success).toBe(false);
  expect(goalsSchema.safeParse({ primary: "event", secondary: null }).success).toBe(true);
});

test.each([["05:30", true], ["16:00", true], ["05:15", false], ["24:00", false], ["5:30", false]])("jam gowes %s → %s (FR-ONB-08)", (rideTime, ok) => {
  expect(scheduleSchema.safeParse({ ...schedule, rideTime }).success).toBe(ok);
});

test("ride panjang harus di hari yang bisa; semua hari kosong boleh (EC-PRG-01)", () => {
  expect(scheduleSchema.safeParse({ ...schedule, longRideWeekday: 0 }).success).toBe(false);
  expect(scheduleSchema.safeParse({ ...schedule, longRideWeekday: null }).success).toBe(false);
  expect(scheduleSchema.safeParse({ ...schedule, days: Array(7).fill(day(0)), longRideWeekday: null }).success).toBe(true);
});

test("hari yang bisa minimal 30 menit; menit di hari kosong dibuang", () => {
  expect(scheduleSchema.safeParse({ ...schedule, days: schedule.days.with(1, day(20)) }).success).toBe(false);
  expect(scheduleSchema.parse({ ...schedule, days: schedule.days.with(0, { available: false, maxMinutes: 90 }) }).days[0]).toEqual({ available: false, maxMinutes: 0 });
});

test("pantangan babi menjadi pilihan tetap halal, tanpa ganda", () => {
  expect(profileSchema.parse({ ...profile, foodRestrictions: ["Babi", "halal", "Kiwi"] }).foodRestrictions).toEqual(["halal", "kiwi"]);
});
