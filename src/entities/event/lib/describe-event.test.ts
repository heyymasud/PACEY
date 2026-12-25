import { expect, test } from "vitest";
import { createT } from "@/shared/i18n";
import { countdown, describeCourse, formatEventDate } from "./describe-event";

const t = createT("id");

test("jarak dengan dan tanpa elevasi", () => {
  expect(describeCourse(t, { kind: "gran_fondo", distanceKm: 101.4, elevationM: 1200 })).toBe("Gran fondo 101,4 km, naik 1.200 m");
  expect(describeCourse(t, { kind: "mtb", distanceKm: 30, elevationM: null })).toBe("MTB 30 km");
});

test("hitung mundur dan tanggal bertahun", () => {
  expect([23, 1, 0, -4].map((days) => countdown(t, days))).toEqual(["23 hari lagi", "Besok", "Hari ini", "Sudah lewat"]);
  expect(formatEventDate(t, "2027-03-14")).toBe("Minggu, 14 Maret 2027");
});
