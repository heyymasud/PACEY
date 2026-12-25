import { expect, test } from "vitest";
import { deviceSummary, goalsSummary, pauseSummary, scheduleSummary } from "./summaries";
import { createT } from "@/shared/i18n";

const t = createT("id");

const day = (maxMinutes: number) => ({ available: maxMinutes > 0, maxMinutes });

test("ringkasan jadwal menyebut hari, menit, ride panjang, dan jam", () => {
  expect(scheduleSummary(t, { days: [0, 60, 0, 0, 0, 120, 0].map(day), longRideWeekday: 5, rideTime: "05:30" })).toBe("Selasa 60, Sabtu 120 menit. Ride panjang Sabtu, jam\u00a005.30");
  expect(scheduleSummary(t, { days: Array(7).fill(day(0)), longRideWeekday: null, rideTime: "05:30" })).toBe("Tidak ada hari yang bisa");
});

test("status jeda", () => {
  expect(pauseSummary(t, null)).toBe("Program berjalan");
  expect(pauseSummary(t, "2026-12-23")).toBe("Dijeda sejak Rab, 23 Des");
});

test("bagian kosong dan pilihan opsional", () => {
  expect(goalsSummary(t, null)).toBe("Belum diisi");
  expect(goalsSummary(t, { primary: "bugar", secondary: "turun_berat" })).toBe("Bugar dan sehat, lalu Turun berat badan");
  expect(deviceSummary(t, { hrSensor: "armband", deviceName: null })).toBe("Armband");
});
