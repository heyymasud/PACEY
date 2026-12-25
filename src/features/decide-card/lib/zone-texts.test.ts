import { expect, test } from "vitest";
import { describeZoneReason } from "./zone-texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("usulan zona menyebut ride, HR, dan batas Zona 2 lama serta baru", () => {
  const reason = describeZoneReason(t, { date: "2026-12-26", from: { maxHr: 183, zone2Max: 140 }, to: { maxHr: 188, zone2Max: 144 } });
  expect(reason).toContain("188 bpm di ride Sab, 26 Des");
  expect(reason).toContain("Zona 2 sampai 144 bpm, tadinya 140");
});
