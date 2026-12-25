import { expect, test } from "vitest";
import { describeWeatherChange } from "./weather-texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

const from = { kind: "tempo" as const, durationMin: 60, date: "2026-12-24", rideTime: "05:30" };

test("usulan cuaca menyebut yang berubah saja", () => {
  expect(describeWeatherChange(t, { from, to: { type: "jam", rideTime: "15:30" } })).toEqual({ from: "Kam, 24 Des, 05.30", to: "Kam, 24 Des, 15.30" });
  expect(describeWeatherChange(t, { from, to: { type: "hari", date: "2026-12-26" } }).to).toBe("Sab, 26 Des");
  expect(describeWeatherChange(t, { from, to: { type: "singkat", durationMin: 45 } })).toEqual({ from: "Tempo 60 menit", to: "45 menit" });
  expect(describeWeatherChange(t, { from, to: { type: "istirahat" } }).to).toBe("Istirahat");
});
