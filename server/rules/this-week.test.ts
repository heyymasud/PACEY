import { expect, test } from "vitest";
import { preferThisWeek } from "./this-week";

const SESSIONS = [{ id: "1", date: "2026-12-26" }, { id: "2", date: "2027-01-02" }, { id: "3", date: "2026-12-31" }];
const fix = (said: string, choice = { session_id: "2", new_date: "2027-01-03" as string | null }) => preferThisWeek(choice, [said], SESSIONS, "2026-12-28");

test("hari tanpa keterangan = minggu ini, termasuk hari tujuannya", () => {
  expect(fix("geser ride panjang Sabtu ke Minggu ya")).toEqual({ session_id: "1", new_date: "2026-12-27" });
  expect(fix("geser sabtu", { session_id: "2", new_date: null })).toEqual({ session_id: "1", new_date: null });
  expect(fix("geser sabtu ke minggu", { session_id: "2", new_date: "2026-12-27" })).toEqual({ session_id: "1", new_date: "2026-12-27" });
});

test.each(["geser Sabtu depan ke Minggu", "geser Sabtu minggu depan", "geser Sabtu 2 Januari", "geser ride panjang", "geser sabtu mendatang", "geser sesi sabtu mingdep", "sabtu minggu selanjutnya", "next week sabtu", "sabtu besok"])("dibiarkan: %s", (said) => {
  expect(fix(said)).toEqual({ session_id: "2", new_date: "2027-01-03" });
});

test("dibiarkan bila minggu ini tidak punya sesi di hari itu", () => {
  expect(fix("geser Kamis ke Jumat", { session_id: "3", new_date: "2027-01-01" })).toEqual({ session_id: "3", new_date: "2027-01-01" });
});
