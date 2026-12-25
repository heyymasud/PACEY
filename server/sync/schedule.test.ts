import { expect, test } from "vitest";
import { JOBS } from "../jobs";
import { findDueJobs } from "./schedule";

const user = { userId: "u", timezone: "Asia/Jakarta", rideTime: "05:30:00", polling: true, needsHistory: false, connected: true, coached: true, needsProgress: false, eveningTime: "19:30" };
/** Semua tick dalam satu hari WIB (UTC+7), dimulai 00:00:40. */
function runDay(overrides: Partial<typeof user> = {}) {
  const start = Date.parse("2026-12-21T17:00:40Z");
  return Array.from({ length: 288 }, (_, i) => new Date(start + i * 300_000)).flatMap((now) =>
    findDueJobs({ ...user, ...overrides }, now).map((due) => ({ ...due, wib: new Date(now.getTime() + 7 * 3600_000).toISOString().slice(11, 16) })),
  );
}

test("BR-DAT-01: polling tiap 15 menit, 05.00 sampai sebelum 21.00", () => {
  const polls = runDay().filter((d) => d.job === JOBS.poll);
  expect(polls).toHaveLength(64);
  expect([polls[0]?.wib, polls[1]?.wib, polls.at(-1)?.wib]).toEqual(["05:00", "05:15", "20:45"]);
  expect(new Set(polls.map((p) => p.slot)).size).toBe(64);
});

test("koneksi OAuth tanpa cadangan tidak di-polling", () => {
  expect(runDay({ polling: false }).some((d) => d.job === JOBS.poll)).toBe(false);
});

test("rekonsiliasi 03.00; wellness jam gowes −60 menit dan ulang 2 jam kemudian", () => {
  const daily = runDay({ coached: false }).filter((d) => d.job !== JOBS.poll).map((d) => [d.wib, d.slot]);
  expect(daily).toEqual([["03:00", "2026-12-22"], ["04:30", "2026-12-22:pagi"], ["06:30", "2026-12-22:ulang"]]);
});

test("impor riwayat yang belum berhasil menggantikan rekonsiliasi harian", () => {
  const jobs = runDay({ needsHistory: true }).map((d) => d.job);
  expect(jobs.filter((job) => job === JOBS.importHistory)).toHaveLength(1);
  expect(jobs).not.toContain(JOBS.reconcile);
});

test("BR-NTF-03: slot mengikuti zona waktu pengguna, juga bila −60 menit melewati tengah malam", () => {
  expect(runDay({ timezone: "Asia/Jayapura" }).find((d) => d.job === JOBS.reconcile)?.wib).toBe("01:00");
  expect(runDay({ rideTime: "00:30" }).filter((d) => d.job === JOBS.wellness).map((d) => d.wib).sort()).toEqual(["01:30", "23:30"]);
});

test("job harian: pagi −45 menit, tidak aktif 10.00, cuaca malam 19.30; tetap jalan tanpa koneksi, tidak sebelum onboarding selesai", () => {
  const daily = [["00:00", JOBS.progress, "2026-12-22"], ["04:45", JOBS.morning, "2026-12-22"], ["10:00", JOBS.inactivity, "2026-12-22"], ["19:30", JOBS.evening, "2026-12-22"]];
  expect(runDay({ connected: false }).map((d) => [d.wib, d.job, d.slot])).toEqual(daily);
  expect(runDay({ connected: false, coached: false })).toEqual([]);
});

test("FR-GAM-06: tanpa catatan XP dihitung mundur di tick mana pun; rapor bulanan hanya tanggal 1 pukul 08.00", () => {
  const at = (wib: string) => findDueJobs({ ...user, connected: false }, new Date(`${wib}+07:00`)).map(({ job }) => job);
  expect(findDueJobs({ ...user, connected: false, needsProgress: true }, new Date("2026-12-22T13:22:00+07:00"))).toEqual([{ job: JOBS.progress, slot: "2026-12-22" }]);
  expect(at("2027-01-01T08:01:00")).toEqual([JOBS.monthly]);
  expect(at("2027-01-02T08:01:00")).toEqual([]);
});
