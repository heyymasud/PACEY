import { expect, test } from "vitest";
import { deviceSummary, goalsSummary, pauseSummary, scheduleSummary } from "./summaries";
import { createT } from "@/shared/i18n";

const t = createT("id");

const day = (maxMinutes: number) => ({ available: maxMinutes > 0, maxMinutes });

test("ringkasan jadwal menyebut jumlah hari", () => {
  expect(scheduleSummary(t, { days: [0, 60, 0, 0, 0, 125, 0].map(day), longRideWeekday: 5, rideTime: "05:30" })).toBe("2 hari");
  expect(scheduleSummary(t, { days: Array(7).fill(day(0)), longRideWeekday: null, rideTime: "05:30" })).toBe("Tidak ada hari yang bisa");
});

test("tanggal mulai jeda", () => {
  expect(pauseSummary(t, "2026-12-23")).toBe("Dijeda sejak Rab, 23 Des");
});

test("bagian kosong dan pilihan opsional", () => {
  expect(goalsSummary(t, null)).toBe("Belum diisi");
  expect(goalsSummary(t, { primary: "bugar", secondary: "turun_berat" })).toBe("Bugar dan sehat");
  expect(deviceSummary(t, { hrSensor: "armband", deviceName: null })).toBe("Armband");
});
