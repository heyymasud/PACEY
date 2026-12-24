import { expect, test } from "vitest";
import type { Session } from "@/entities/training-day";
import { nextSession } from "./next-session";

const session = (date: string, kind: Session["kind"], status: Session["status"] = "terjadwal"): Session => ({ id: date, date, kind, status, durationMin: 30, blocks: [], zoneTarget: 2, hrRange: null, explanation: "", rideTime: null });

test("berikutnya = sesi terbuka setelah hari ini, bukan istirahat", () => {
  const week = [session("2026-12-24", "tempo"), session("2026-12-25", "istirahat"), session("2026-12-26", "pemulihan", "digeser")];
  expect(nextSession(week, "2026-12-24")?.date).toBe("2026-12-26");
  expect(nextSession(week, "2026-12-26")).toBeNull();
});
