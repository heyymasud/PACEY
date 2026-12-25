import { expect, test } from "vitest";
import { describeMissed, nameTarget } from "./after-ride";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("hari tujuan: besok, juga lewat pergantian bulan, atau nama harinya", () => {
  expect(nameTarget(t, "2026-12-24", "2026-12-25")).toBe("besok");
  expect(nameTarget(t, "2026-11-30", "2026-12-01")).toBe("besok");
  expect(nameTarget(t, "2026-12-24", "2026-12-26")).toBe("Sabtu");
});

test("BR-PRG-05: hanya sesi berat yang dijanjikan hari lain", () => {
  expect(describeMissed(t, { zoneTarget: 3 })).toContain("dicarikan hari lain");
  expect(describeMissed(t, { zoneTarget: 2 })).toBe("Kalau dibiarkan, besok pagi sesi ini dicatat terlewat.");
});
