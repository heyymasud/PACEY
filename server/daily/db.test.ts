// Butuh DB termigrasi (005l); sumber cuaca dipalsukan. Minggu program Senin 21 – Minggu 27 Desember 2026.
import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
import { dateText } from "../db/dates";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { linkRide } from "../assessment";
import { saveSection } from "../profile";
import { endPause, startPause } from "../program/pause";
import { SESSION_LIBRARY, type SessionKind } from "../rules/program";
import { overrideAlert } from "../safety";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "../session/errors";
import { moveSession } from "../session/move";
import { decideCard } from "../session/cards";
import { requestReplacement } from "../session/replace";
import { addDays } from "../time";
import { loadToday } from "../today";
import { type Checkin, saveCheckin } from "../wellness/checkin";
import { clearForecasts, fakeSlots, fakeWeather, type FakeSlot, pickWilayah } from "../weather/test-forecast";
import { checkInactivity, reevaluateSafety, runEvening, runMorning } from "./index";
import { easeNextHardSession } from "./missed";

const TODAY = "2026-12-23"; // Rabu
const MORNING = new Date("2026-12-22T21:45:00Z"); // Rabu 04.45 WIB
const NEXT_MORNING = new Date("2026-12-23T21:45:00Z"); // Kamis 04.45 WIB
const EVENING = new Date("2026-12-23T12:30:00Z"); // Rabu 19.30 WIB
const users: string[] = [];
const codes: string[] = [];
let userId: string;
let place = 500;
let ids: Record<string, string>;

const WEEK: [number, SessionKind, number][] = [[21, "istirahat", 0], [22, "endurance", 45], [23, "tempo", 60], [24, "istirahat", 0], [25, "interval", 60], [26, "ride_panjang", 90]];

async function plan(week = WEEK) {
  ids = await withUser(userId, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "bangun", explanation: "x", source: "fallback", week_in_cycle: 1 }).returning("id").executeTakeFirstOrThrow();
    const rows = await trx.insertInto("session").values(week.map(([day, kind, duration_min]) => ({
      program_week_id: id, user_id: userId, date: `2026-12-${day}`, kind, category: SESSION_LIBRARY[kind].category, duration_min, zone_target: SESSION_LIBRARY[kind].zone, explanation: "Inti minggu ini.",
      blocks: JSON.stringify(SESSION_LIBRARY[kind].category === "berat" ? [{ minutes: 8, zone: SESSION_LIBRARY[kind].zone }] : []),
    }))).returning(["id", dateText("date").as("date")]).execute();
    return Object.fromEntries(rows.map((row) => [row.date.slice(-2), row.id]));
  });
}
const idOf = (day: number) => ids[day] ?? "0";
const done = (...days: number[]) => withUser(userId, (trx) => trx.updateTable("session").set({ status: "selesai" }).where("id", "in", days.map(idOf)).execute());
const sessions = (date: string) => withUser(userId, (trx) => trx.selectFrom("session").select(["id", "kind", "duration_min", "status", "cause", "replaces_session_id"]).where(dateText("date"), "=", date).orderBy("id").execute());
const active = async (date: string) => (await sessions(date)).filter(({ status }) => ["terjadwal", "digeser"].includes(status));
const notices = () => withUser(userId, (trx) => trx.selectFrom("notification").select(["kind", "title", "body"]).orderBy("id").execute());
const cards = () => withUser(userId, (trx) => trx.selectFrom("action_card").select(["id", "status", "payload"]).where("kind", "=", "cuaca").orderBy("id").execute());
const checkin = async (values: Checkin, now = MORNING) => { await saveCheckin(userId, values, now); await reevaluateSafety(userId, { notifyRaise: false, now }); };
/** 32 hari ber-HR istirahat 55; `today` dan kemarin memakai `raised`. */
const restingHr = (raised: number, days = 32) => withUser(userId, (trx) => trx.insertInto("wellness").values(Array.from({ length: days }, (_, ago) => ({ user_id: userId, date: addDays(TODAY, -ago), resting_hr: ago < 2 ? raised : 55 }))).execute());
const addRide = async (date: string, { load = 50, rpe = null }: { load?: number | null; rpe?: string | null } = {}) => withUser(userId, async (trx) => {
  const { id } = await trx.insertInto("activity").values({ user_id: userId, intervals_id: `r-${date}`, start_at: `${date}T00:00:00Z`, date_local: date, type: "Ride", is_cycling: true, ride_kind: "road", moving_time_s: 3600, load, rpe, processed_at: MORNING }).returning("id").executeTakeFirstOrThrow();
  return id;
});
/** Prakiraan aman kecuali slot yang disebut. */
const sky = (changes: FakeSlot[] = [], aqi: number | "mati" = 60) => fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 4, changes), aqi, place });
const morning = (now = MORNING, weather = sky()) => runMorning(userId, { now, fetchFn: weather.fetchFn });
const evening = (weather = sky(), now = EVENING) => runEvening(userId, { now, fetchFn: weather.fetchFn });
/** Badai sepanjang hari kedua (Kamis WIB), lewat dari pagi sampai sore. */
const stormOn = (...hours: string[]) => hours.map((at): FakeSlot => ({ at, desc: "Hujan Petir" }));

beforeEach(async () => {
  users.push((userId = await createTestUser()));
  const code = await pickWilayah((place += 1));
  codes.push(code);
  await saveSection("schedule", userId, { days: [60, 60, 60, 60, 60, 120, 60].map((m) => ({ available: true, maxMinutes: m })), longRideWeekday: 5, rideTime: "05:30" });
  await withUser(userId, async (trx) => {
    await trx.updateTable("profile").set({ adm4_code: code }).execute();
    await trx.insertInto("connection").values({ user_id: userId, method: "api_key", status: "terhubung", token_enc: Buffer.from("x"), connected_at: "2026-11-01T00:00:00Z" }).execute();
  });
});
afterAll(async () => {
  await deleteTestUsers(users);
  await clearForecasts(codes);
  await closeDb();
});

describe("keselamatan pagi (FR-SAF-01, AC-SAF-01/03)", () => {
  test("goal (a): HR istirahat +6 bpm dua hari → Perhatian, sesi diringankan, lalu sesi asli bisa dikembalikan", async () => {
    await plan(); await done(22); await restingHr(61);
    await morning();
    expect(await active(TODAY)).toMatchObject([{ kind: "endurance", duration_min: 60, cause: "keselamatan", replaces_session_id: idOf(23) }]);
    const { alert } = await loadToday(userId, MORNING, sky());
    expect(alert).toMatchObject({ level: "kuning", signals: ["hr_istirahat"], canOverride: true, change: { from: { kind: "tempo" }, to: { kind: "endurance" } } });
    expect(await notices()).toMatchObject([{ kind: "pagi", title: "Perhatian: jalani lebih ringan" }]);
    expect(JSON.stringify(await notices())).not.toMatch(/61|bpm/); // tanpa angka kesehatan

    await overrideAlert(userId, alert?.id ?? "0", MORNING);
    expect(await active(TODAY)).toMatchObject([{ id: idOf(23), kind: "tempo" }]);
    await reevaluateSafety(userId, { notifyRaise: true, now: MORNING });
    expect(await active(TODAY)).toMatchObject([{ id: idOf(23) }]); // pilihan pengguna tidak ditimpa
    expect((await loadToday(userId, MORNING, sky())).alert).toMatchObject({ overridden: true, canOverride: false, overrides: 1 });
  });

  test("EC-DAT-07: data jarang → tanpa peringatan, sesi tetap, dan tandanya dilaporkan belum dicek", async () => {
    await plan(); await done(22); await restingHr(61, 5);
    await morning();
    expect(await active(TODAY)).toMatchObject([{ id: idOf(23) }]);
    expect(await loadToday(userId, MORNING, sky())).toMatchObject({ alert: null, uncheckedSignals: ["kesegaran", "hr_istirahat", "tidur"] });
  });

  test("dijalankan berulang tidak menumpuk pengganti atau pesan; level naik membatalkan pengabaian", async () => {
    await plan(); await done(22); await restingHr(61);
    await morning(); await morning();
    expect(await sessions(TODAY)).toHaveLength(2);
    expect(await notices()).toHaveLength(1);
    await overrideAlert(userId, (await loadToday(userId, MORNING, sky())).alert?.id ?? "0", MORNING);
    await withUser(userId, (trx) => trx.updateTable("wellness").set({ sleep_s: 5 * 3600 }).execute());
    await reevaluateSafety(userId, { notifyRaise: true, now: MORNING });
    await reevaluateSafety(userId, { notifyRaise: true, now: MORNING });
    expect(await active(TODAY)).toMatchObject([{ kind: "istirahat" }]);
    expect((await notices()).map(({ kind }) => kind)).toEqual(["pagi", "keselamatan"]);
  });

  test("peringatan yang hilang mengembalikan sesi asli; hari yang sudah dijalani tidak diubah", async () => {
    await plan(); await done(22); await restingHr(61);
    await morning();
    await withUser(userId, (trx) => trx.updateTable("wellness").set({ resting_hr: 55 }).execute());
    await reevaluateSafety(userId, { notifyRaise: true, now: MORNING });
    expect(await active(TODAY)).toMatchObject([{ id: idOf(23), status: "terjadwal" }]);
    await addRide(TODAY);
    await checkin({ feeling: "sakit", illness: null });
    expect(await active(TODAY)).toMatchObject([{ id: idOf(23) }]);
    // Tetap dicatat dan ditampilkan, supaya hitungan hari berturut tidak putus.
    expect((await loadToday(userId, MORNING, sky())).alert).toMatchObject({ level: "oranye", signals: ["sakit"], canOverride: false });
  });

  test("BR-SAF-02: tanda yang sama tiga hari berturut dari baris tersimpan → Istirahat", async () => {
    await plan(); await done(22); await restingHr(61);
    await withUser(userId, (trx) => trx.insertInto("safety_alert").values(["2026-12-21", "2026-12-22"].map((date) => ({ user_id: userId, date, level: "kuning", signals: ["hr_istirahat"] }))).execute());
    await morning();
    expect(await active(TODAY)).toMatchObject([{ kind: "istirahat" }]);
  });

  test("sesi yang diringankan lalu digeser tidak hilang dan aslinya tidak hidup lagi di hari lewat", async () => {
    await plan(); await done(22); await restingHr(61);
    await morning();
    const [eased] = await active(TODAY);
    await moveSession(userId, eased?.id ?? "0", "2026-12-24", MORNING);
    await withUser(userId, (trx) => trx.updateTable("wellness").set({ resting_hr: 55 }).execute());
    await morning(NEXT_MORNING);
    expect(await active("2026-12-24")).toMatchObject([{ id: eased?.id, kind: "endurance" }]);
    expect((await sessions(TODAY)).find(({ id }) => id === idOf(23))?.status).toBe("diganti");
  });

  test("BR-PRG-02: sesi berat tidak bisa digeser ke sebelah sesi berat yang sedang diringankan", async () => {
    await plan([[23, "tempo", 60], [26, "interval", 60]]); await restingHr(61);
    await morning();
    await expect(moveSession(userId, idOf(26), "2026-12-24", MORNING)).rejects.toBeInstanceOf(RuleViolationError);
  });

  test("sesi asli yang dikembalikan memakai jam yang sudah dipilih karena cuaca", async () => {
    await plan(); await done(22); await restingHr(61);
    await morning(MORNING, sky(stormOn("2026-12-22T22:30:00Z")));
    const today = await loadToday(userId, MORNING, sky());
    await decideCard(userId, today.weatherCard?.id ?? "0", "accept", MORNING);
    await overrideAlert(userId, today.alert?.id ?? "0", MORNING);
    const row = await withUser(userId, (trx) => trx.selectFrom("session").select(["status", "ride_time"]).where("id", "=", idOf(23)).executeTakeFirstOrThrow());
    expect(row).toEqual({ status: "terjadwal", ride_time: "07:00:00" });
  });

  test("AC-SAF-03, BR-SAF-04: merah tidak bisa diabaikan; milik orang lain dan hari lain juga tidak", async () => {
    await plan();
    const [red, old] = await withUser(userId, (trx) => trx.insertInto("safety_alert").values([{ user_id: userId, date: TODAY, level: "merah" }, { user_id: userId, date: "2026-12-22", level: "kuning" }]).returning("id").execute());
    await expect(overrideAlert(userId, red?.id ?? "0", MORNING)).rejects.toBeInstanceOf(RuleViolationError);
    await expect(overrideAlert(userId, old?.id ?? "0", MORNING)).rejects.toBeInstanceOf(SessionStateError);
    const other = await createTestUser();
    users.push(other);
    await expect(overrideAlert(other, old?.id ?? "0", MORNING)).rejects.toBeInstanceOf(SessionNotFoundError);
  });
});

describe("sakit (FR-SAF-06, BR-SAF-05)", () => {
  test("tanpa jawaban lanjutan → istirahat; pilek → sesi santai; segar lagi → sesi asli", async () => {
    await plan(); await done(22);
    await checkin({ feeling: "sakit", illness: null });
    expect(await active(TODAY)).toMatchObject([{ kind: "istirahat", cause: "keselamatan" }]);
    await checkin({ feeling: "sakit", illness: "pilek" });
    expect(await active(TODAY)).toMatchObject([{ kind: "endurance", duration_min: 60 }]);
    expect((await loadToday(userId, MORNING, sky())).alert).toMatchObject({ signals: ["pilek"] });
    await checkin({ feeling: "segar", illness: null });
    expect(await active(TODAY)).toMatchObject([{ id: idOf(23), kind: "tempo" }]);
  });

  test("besoknya masih istirahat, 48 jam kemudian mulai ringan, lalu normal", async () => {
    await plan([[23, "tempo", 60], [24, "endurance", 45], [25, "interval", 60], [26, "interval", 60]]);
    await checkin({ feeling: "sakit", illness: "berat" });
    await morning(new Date("2026-12-23T21:45:00Z"));
    expect(await active("2026-12-24")).toMatchObject([{ kind: "istirahat" }]);
    await morning(new Date("2026-12-24T21:45:00Z"));
    expect(await active("2026-12-25")).toMatchObject([{ kind: "endurance" }]);
    await addRide("2026-12-25");
    await morning(new Date("2026-12-25T21:45:00Z"));
    expect(await active("2026-12-26")).toMatchObject([{ id: idOf(26), kind: "interval" }]);
  });
});

describe("peringatan yang diabaikan atau dilewati", () => {
  test("sakit atau pilek setelah pengabaian tetap berlaku: yang diabaikan tanda lelah, bukan sakitnya", async () => {
    await plan([[23, "interval", 60]]); await restingHr(61);
    await morning();
    await overrideAlert(userId, (await loadToday(userId, MORNING, sky())).alert?.id ?? "0", MORNING);
    await withUser(userId, (trx) => trx.updateTable("wellness").set({ resting_hr: 55 }).execute());
    await checkin({ feeling: "sakit", illness: "pilek" });
    expect(await active(TODAY)).toMatchObject([{ kind: "endurance" }]);
    expect((await loadToday(userId, MORNING, sky())).alert).toMatchObject({ overridden: false, canOverride: true });

    await withUser(userId, (trx) => trx.updateTable("wellness").set({ resting_hr: 61, sleep_s: 5 * 3600, feeling: null, illness: null }).where("date", ">=", new Date("2026-12-22T00:00:00Z")).execute());
    await reevaluateSafety(userId, { notifyRaise: false, now: MORNING });
    await overrideAlert(userId, (await loadToday(userId, MORNING, sky())).alert?.id ?? "0", MORNING);
    expect(await active(TODAY)).toMatchObject([{ kind: "interval" }]);
    await checkin({ feeling: "sakit", illness: "berat" });
    expect(await active(TODAY)).toMatchObject([{ kind: "istirahat" }]);
  });

  test("hari berperingatan tidak menerima sesi lain, juga lewat tukar hari; setelah diabaikan boleh", async () => {
    await plan([[22, "tempo", 60], [23, "istirahat", 0], [24, "istirahat", 0], [26, "interval", 60]]);
    await checkin({ feeling: "sakit", illness: "berat" });
    await morning();
    const [makeup] = await active("2026-12-24");
    expect(makeup).toMatchObject({ kind: "tempo", cause: "terlewat" });
    await expect(moveSession(userId, makeup?.id ?? "0", TODAY, MORNING)).rejects.toBeInstanceOf(RuleViolationError);
    expect(await active("2026-12-24")).toMatchObject([{ id: makeup?.id }]);
  });

  test("tukar hari juga ditahan saat Perhatian, dan bebas setelah diabaikan", async () => {
    await plan([[23, "endurance", 90], [25, "tempo", 60]]); await restingHr(61);
    await morning();
    const [eased] = await active(TODAY);
    await expect(moveSession(userId, eased?.id ?? "0", "2026-12-25", MORNING)).rejects.toBeInstanceOf(RuleViolationError);
    await overrideAlert(userId, (await loadToday(userId, MORNING, sky())).alert?.id ?? "0", MORNING);
    await moveSession(userId, idOf(25), TODAY, MORNING);
    expect(await active(TODAY)).toMatchObject([{ id: idOf(25), kind: "tempo" }]);
  });

  test("sakit hari ini → tidak ada kabar sesi untuk besok", async () => {
    await plan([[23, "istirahat", 0], [24, "tempo", 60]]);
    await checkin({ feeling: "sakit", illness: "berat" });
    await evening();
    expect(await notices()).toEqual([]);
  });
});

describe("sesi terlewat (BR-PRG-05, AC-PRG-04)", () => {
  const MISSED: typeof WEEK = [[22, "tempo", 60], [23, "endurance", 45], [24, "istirahat", 0], [26, "ride_panjang", 90]];

  test("goal (b): Tempo Selasa terlewat → Rabu pagi dipindah ke Kamis", async () => {
    await plan(MISSED);
    await morning(); await morning();
    expect(await sessions("2026-12-22")).toMatchObject([{ status: "terlewat" }]);
    expect(await sessions("2026-12-24")).toMatchObject([{ kind: "istirahat", status: "diganti" }, { kind: "tempo", duration_min: 60, status: "digeser", cause: "terlewat", replaces_session_id: idOf(22) }]);
    expect(await notices()).toMatchObject([{ kind: "pagi", title: "Sesimu dipindah", body: expect.stringContaining("Tempo 60 menit yang terlewat dipindah ke Kamis.") }]);
    const { week } = await loadToday(userId, MORNING, sky());
    expect(week?.sessions.map(({ status }) => status)).toEqual(["terlewat", "terjadwal", "digeser", "terjadwal"]);
  });

  test("ride Selasa ternyata terlambat masuk → pindahannya dibatalkan dan hari istirahat kembali", async () => {
    await plan(MISSED);
    await morning();
    const rideId = await addRide("2026-12-22");
    await withUser(userId, (trx) => linkRide(trx, userId, rideId, MORNING));
    expect(await sessions("2026-12-22")).toMatchObject([{ id: idOf(22), status: "selesai" }]);
    expect(await active("2026-12-24")).toMatchObject([{ kind: "istirahat" }]);
  });

  test("Tempo terlewat tidak mengisi hari istirahat karena keselamatan, juga bila datanya dinilai sebelum job pagi", async () => {
    await plan([[22, "tempo", 60], [23, "endurance", 45], [24, "istirahat", 0], [25, "istirahat", 0]]);
    await checkin({ feeling: "sakit", illness: "berat" });
    await morning();
    expect(await active(TODAY)).toMatchObject([{ kind: "istirahat", cause: "keselamatan", replaces_session_id: idOf(23) }]);
    expect(await active("2026-12-24")).toMatchObject([{ kind: "tempo", cause: "terlewat" }]);
  });

  test("BR-PRG-02: tidak menempel sesi berat yang sedang diringankan, dan istirahat pilihan pengguna tidak ditimpa", async () => {
    await plan([[22, "tempo", 60], [23, "interval", 60], [24, "istirahat", 0], [25, "endurance", 45], [27, "endurance", 45]]);
    await restingHr(61);
    await reevaluateSafety(userId, { notifyRaise: false, now: MORNING });
    await decideCard(userId, (await requestReplacement(userId, idOf(25), "nyeri", MORNING)).id, "accept", MORNING);
    await morning();
    expect(await active("2026-12-24")).toMatchObject([{ kind: "istirahat" }]);
    expect(await active("2026-12-25")).toMatchObject([{ kind: "istirahat" }]);
    expect(await active("2026-12-26")).toMatchObject([{ kind: "tempo" }]);
  });

  test("ride terlambat juga membatalkan pindahan yang sudah diringankan, dan tidak ada yang hidup lagi", async () => {
    await plan(MISSED);
    await morning();
    await withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date: "2026-12-24", feeling: "sakit", illness: "pilek" }).execute());
    await reevaluateSafety(userId, { notifyRaise: false, now: NEXT_MORNING });
    expect(await active("2026-12-24")).toMatchObject([{ kind: "endurance", cause: "keselamatan" }]);
    const rideId = await addRide("2026-12-22");
    await withUser(userId, async (trx) => { await linkRide(trx, userId, rideId, NEXT_MORNING); await trx.updateTable("wellness").set({ feeling: "segar", illness: null }).execute(); });
    await reevaluateSafety(userId, { notifyRaise: false, now: NEXT_MORNING });
    expect(await active("2026-12-24")).toMatchObject([{ kind: "istirahat", id: idOf(24) }]);
  });

  test("ride terlambat setelah pindahannya digeser pengguna: minggu tetap utuh dan beban rencana benar", async () => {
    await plan([[24, "tempo", 60], [25, "istirahat", 0], [26, "ride_panjang", 90], [27, "istirahat", 0]]);
    const [friday, saturday] = [new Date("2026-12-24T21:45:00Z"), new Date("2026-12-25T21:45:00Z")];
    const planned = async () => (await loadToday(userId, saturday, sky())).week?.load.planned;
    const before = await planned();
    await morning(friday);
    await moveSession(userId, (await active("2026-12-25"))[0]?.id ?? "0", "2026-12-27", friday);
    const rideId = await addRide("2026-12-24");
    await withUser(userId, (trx) => linkRide(trx, userId, rideId, saturday));
    expect(await active("2026-12-27")).toMatchObject([{ kind: "istirahat" }]);
    expect(await active("2026-12-26")).toMatchObject([{ id: idOf(26) }]);
    expect(await planned()).toBe(before);
  });

  test("sudah gowes sebelum job pagi: pemindahan tetap dikabarkan", async () => {
    await plan([[22, "tempo", 60], [24, "istirahat", 0]]);
    await addRide(TODAY);
    await morning();
    expect(await notices()).toMatchObject([{ kind: "pagi", title: "Sesimu dipindah" }]);
  });

  test("tanpa koneksi, atau ride hari itu belum diproses, tidak dianggap terlewat", async () => {
    await plan(MISSED);
    const rideId = await addRide("2026-12-22");
    await withUser(userId, (trx) => trx.updateTable("activity").set({ processed_at: null }).where("id", "=", rideId).execute());
    await morning();
    expect(await active("2026-12-22")).toHaveLength(1);
    await withUser(userId, async (trx) => { await trx.deleteFrom("activity").execute(); await trx.updateTable("connection").set({ status: "terputus" }).execute(); });
    await morning();
    expect(await active("2026-12-22")).toHaveLength(1);
  });
});

describe("ride bebas berat (BR-PRG-06)", () => {
  test("sesi berat berikutnya menjadi santai, sekali per ride", async () => {
    await plan([[25, "interval", 60], [26, "ride_panjang", 90]]);
    const rideId = await addRide(TODAY, { load: 200 });
    for (let i = 0; i < 2; i += 1) await withUser(userId, (trx) => easeNextHardSession(trx, userId, rideId, TODAY, EVENING));
    expect(await sessions("2026-12-25")).toMatchObject([{ status: "diganti" }, { kind: "endurance", duration_min: 60, cause: `ride:${rideId}` }]);
    expect(await notices()).toMatchObject([{ kind: "program", title: "Sesi Jumat dibuat santai" }]);
  });
  test("ride hari Minggu meringankan sesi berat hari Senin", async () => {
    await plan([[25, "interval", 60], [28, "tempo", 60]]);
    const rideId = await addRide("2026-12-27", { load: 200 });
    await withUser(userId, (trx) => easeNextHardSession(trx, userId, rideId, "2026-12-27", new Date("2026-12-27T13:00:00Z")));
    expect(await active("2026-12-28")).toMatchObject([{ kind: "endurance", cause: `ride:${rideId}` }]);
  });
  test("ride berat kemarin yang baru masuk mengenai Tempo hari ini yang sedang diringankan walau itu satu-satunya sesi berat", async () => {
    await plan([[23, "tempo", 60]]); await restingHr(61);
    await morning();
    const rideId = await addRide("2026-12-22", { load: 200 });
    await withUser(userId, (trx) => easeNextHardSession(trx, userId, rideId, TODAY, MORNING));
    expect((await notices()).map(({ kind }) => kind)).toEqual(["pagi"]);
    const { alert } = await loadToday(userId, MORNING, sky());
    await overrideAlert(userId, alert?.id ?? "0", MORNING);
    expect(await active(TODAY)).toMatchObject([{ kind: "endurance", cause: `ride:${rideId}` }]);
  });
  test("ride bebas ringan tidak mengubah apa pun", async () => {
    await plan([[25, "interval", 60]]);
    const rideId = await addRide(TODAY, { load: 20 });
    await withUser(userId, (trx) => easeNextHardSession(trx, userId, rideId, TODAY, EVENING));
    expect(await sessions("2026-12-25")).toHaveLength(1);
  });
});

describe("cuaca (FR-WEA-03/04, AC-WEA-01)", () => {
  const TOMORROW: typeof WEEK = [[24, "endurance", 45], [26, "istirahat", 0]];

  test("goal (c): petir besok pagi → pesan malam berisi usulan, disetujui → jam sesi pindah", async () => {
    await plan(TOMORROW);
    await evening(sky(stormOn("2026-12-23T22:30:00Z")));
    const [notice] = await notices();
    expect(notice).toMatchObject({ kind: "malam", title: "Petir di jam gowes besok", body: expect.stringContaining("Usulan: pindah ke jam 07.00.") });
    const { weatherCard } = await loadToday(userId, EVENING, sky());
    expect(weatherCard).toMatchObject({ title: "Petir di jam gowes besok", from: { date: "2026-12-24", rideTime: "05:30" }, to: { type: "jam", rideTime: "07:00" } });
    expect((await active("2026-12-24"))[0]?.id).toBe(idOf(24)); // BR-WEA-03: belum berubah
    expect(await decideCard(userId, weatherCard?.id ?? "0", "accept", EVENING)).toEqual({ status: "accepted", sessionId: idOf(24) });
    const row = await withUser(userId, (trx) => trx.selectFrom("session").select("ride_time").where("id", "=", idOf(24)).executeTakeFirstOrThrow());
    expect(row.ride_time).toBe("07:00:00");
  });

  test("Minggu malam: usulan untuk Senin tampil di Hari ini walau minggunya berbeda", async () => {
    await plan([[27, "istirahat", 0], [28, "endurance", 45]]);
    const sunday = new Date("2026-12-27T12:30:00Z");
    const weather = fakeWeather({ slots: fakeSlots("2026-12-27T00:00:00Z", 3, stormOn("2026-12-27T21:00:00Z")), place });
    await evening(weather, sunday);
    expect((await loadToday(userId, sunday, weather)).weatherCard).toMatchObject({ title: "Petir di jam gowes besok", from: { date: "2026-12-28" } });
  });

  test("usulan jam hari ini yang sudah lewat tidak ditampilkan dan tidak bisa disetujui", async () => {
    await plan(); await done(22);
    await morning(MORNING, sky(stormOn("2026-12-22T22:30:00Z")));
    const [card] = await cards();
    expect(card).toMatchObject({ payload: { to: { type: "jam", rideTime: "07:00" } } });
    const noon = new Date("2026-12-23T05:00:00Z");
    expect((await loadToday(userId, noon, sky())).weatherCard).toBeNull();
    expect(await decideCard(userId, card?.id ?? "0", "accept", noon)).toMatchObject({ status: "invalid" });
  });

  const hot = () => fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 4).map((slot) => ({ ...slot, t: 31, hu: 70 })), place });
  test("sesi yang sudah dipersingkat karena panas tidak dipersingkat lagi besok paginya", async () => {
    await plan([[24, "tempo", 90]]);
    await evening(hot());
    const [card] = await cards();
    expect(card).toMatchObject({ payload: { to: { type: "singkat" } } });
    await decideCard(userId, card?.id ?? "0", "accept", EVENING);
    await morning(NEXT_MORNING, hot());
    expect(await cards()).toHaveLength(1);
  });

  test("Open-Meteo gagal tidak menutup usulan karena udara", async () => {
    await plan([[23, "endurance", 45]]);
    await morning(MORNING, sky([], 210));
    await morning(MORNING, sky([], "mati"));
    expect(await cards()).toMatchObject([{ status: "pending", payload: { problem: "udara_buruk" } }]);
  });

  test("Open-Meteo gagal dan jam tujuannya kini berpetir → usulannya menjadi istirahat", async () => {
    await plan([[23, "istirahat", 0], [24, "endurance", 45]]);
    const target = "2026-12-24T00:00:00Z"; // Kamis 07.00 WIB
    await evening(sky([], 210));
    const [card] = await cards();
    await withUser(userId, (trx) => trx.updateTable("action_card").set({ payload: JSON.stringify({ ...(card?.payload as object), to: { type: "jam", rideTime: "07:00" } }) }).execute());
    await morning(NEXT_MORNING, sky([{ at: target, desc: "Hujan Petir" }], "mati"));
    expect(await cards()).toMatchObject([{ status: "expired" }, { status: "pending", payload: { problem: "udara_buruk", to: { type: "istirahat" } } }]);
  });

  test("usulan hari ini hilang setelah jam gowesnya lewat", async () => {
    await plan([[23, "endurance", 45]]);
    await morning(MORNING, sky([], 210));
    expect((await loadToday(userId, MORNING, sky([], 210))).weatherCard).not.toBeNull();
    expect((await loadToday(userId, EVENING, sky([], 210))).weatherCard).toBeNull();
  });

  test("sepanjang hari petir → tukar hari; ditolak → tidak diajukan lagi", async () => {
    const allDay = stormOn("2026-12-23T22:30:00Z", "2026-12-24T00:00:00Z", "2026-12-24T03:00:00Z", "2026-12-24T06:00:00Z", "2026-12-24T09:00:00Z");
    await plan(TOMORROW);
    await evening(sky(allDay));
    const [card] = await cards();
    expect(card).toMatchObject({ status: "pending", payload: { to: { type: "hari", date: "2026-12-25" } } });
    expect(await decideCard(userId, card?.id ?? "0", "reject", EVENING)).toEqual({ status: "rejected" });
    await evening(sky(allDay));
    expect(await cards()).toHaveLength(1);
    expect(await notices()).toHaveLength(1);
  });

  test("setuju tukar hari memindahkan sesi", async () => {
    const allDay = stormOn("2026-12-23T22:30:00Z", "2026-12-24T00:00:00Z", "2026-12-24T03:00:00Z", "2026-12-24T06:00:00Z", "2026-12-24T09:00:00Z");
    await plan(TOMORROW);
    await evening(sky(allDay));
    expect(await decideCard(userId, (await cards())[0]?.id ?? "0", "accept", EVENING)).toMatchObject({ status: "accepted" });
    expect(await active("2026-12-25")).toMatchObject([{ id: idOf(24), status: "digeser" }]);
  });

  test("EC-WEA-02: tidak ada opsi → istirahat, besoknya tidak ditandai terlewat", async () => {
    await plan(TOMORROW);
    await evening(fakeWeather({ slots: fakeSlots("2026-12-22T21:00:00Z", 4).map((slot) => ({ ...slot, weather_desc: "Hujan Lebat" })), place }));
    const [card] = await cards();
    expect(card).toMatchObject({ payload: { problem: "hujan_lebat", to: { type: "istirahat" } } });
    await decideCard(userId, card?.id ?? "0", "accept", EVENING);
    expect(await active("2026-12-24")).toMatchObject([{ kind: "istirahat" }]);
    await morning(new Date("2026-12-24T21:45:00Z"));
    expect((await sessions("2026-12-24")).map(({ status }) => status)).toEqual(["diganti", "terjadwal"]);
  });

  test("cuaca aman tetap dikabarkan; usulan lama ditutup saat prakiraan membaik", async () => {
    await plan(TOMORROW);
    await evening(sky(stormOn("2026-12-23T22:30:00Z")), new Date("2026-12-23T09:00:00Z"));
    await evening(sky(), EVENING);
    expect((await cards()).map(({ status }) => status)).toEqual(["expired"]);
    await withUser(userId, (trx) => trx.deleteFrom("notification").execute());
    await evening();
    expect(await notices()).toMatchObject([{ title: "Cuaca besok aman", body: "Endurance santai 45 menit, jam 05.30. Cuaca: berawan, 26°C. Sumber: BMKG." }]);
  });

  test("goal (d): BMKG mati → Hari ini tetap tampil, tanpa pesan malam dan tanpa usulan", async () => {
    await plan(TOMORROW);
    const dead = fakeWeather({ slots: "mati", place });
    await evening(dead);
    expect(await notices()).toEqual([]);
    expect(await loadToday(userId, EVENING, dead)).toMatchObject({ weather: { available: false, missing: "prakiraan" }, weatherCard: null, week: { phase: "bangun" } });
    await withUser(userId, (trx) => trx.updateTable("profile").set({ adm4_code: null }).execute());
    expect((await loadToday(userId, EVENING, dead)).weather).toMatchObject({ available: false, missing: "kelurahan" });
  });
});

describe("tidak aktif (BR-NTF-02) dan jeda", () => {
  const at = (day: string) => new Date(`2026-12-${day}T03:00:00Z`); // 10.00 WIB

  test("tepat 5 hari, diulang tiap 3 hari, dan mengalah pada pesan pagi", async () => {
    await addRide("2026-12-18");
    await checkInactivity(userId, at("22"));
    expect(await notices()).toEqual([]);
    for (const day of ["23", "24", "25", "26"]) await checkInactivity(userId, at(day));
    expect((await notices()).map(({ kind }) => kind)).toEqual(["tidak_aktif", "tidak_aktif"]);
  });

  test("hari dengan pesan pagi menunggu; pengingat sesi biasa mengalah bila sudah diingatkan", async () => {
    await addRide("2026-12-10");
    await plan(); await done(22);
    await morning();
    await checkInactivity(userId, at("23"));
    expect((await notices()).map(({ kind }) => kind)).toEqual(["pagi"]);
    await withUser(userId, (trx) => trx.deleteFrom("notification").execute());
    await checkInactivity(userId, at("23"));
    await morning(at("23"));
    expect((await notices()).map(({ kind }) => kind)).toEqual(["tidak_aktif"]);
  });

  test("sedang diminta pulih → tidak diajak gowes", async () => {
    await addRide("2026-12-10");
    await checkin({ feeling: "sakit", illness: null });
    await checkInactivity(userId, at("23"));
    expect(await notices()).toEqual([]);
  });

  test("sesi berat sebelum jeda tidak dikejar setelah lanjut", async () => {
    await plan([[22, "tempo", 60], [23, "endurance", 45], [25, "istirahat", 0]]);
    await startPause(userId, "lainnya", MORNING);
    expect(await sessions("2026-12-22")).toMatchObject([{ status: "terlewat" }]);
    await endPause(userId, new Date("2026-12-23T03:00:00Z"));
    await morning(NEXT_MORNING);
    expect(await sessions("2026-12-22")).toHaveLength(1);
    expect(await withUser(userId, (trx) => trx.selectFrom("session").select("id").where("cause", "=", "terlewat").execute())).toEqual([]);
  });

  test("dijeda → tanpa pengingat, tanpa penyesuaian, tanpa pesan", async () => {
    await addRide("2026-12-10");
    await plan(); await restingHr(61);
    await startPause(userId, "sakit", MORNING);
    await morning(); await evening(); await checkInactivity(userId, at("23"));
    expect(await notices()).toEqual([]);
    expect(await loadToday(userId, MORNING, sky())).toMatchObject({ week: null, pause: { reason: "sakit", since: TODAY }, alert: null, uncheckedSignals: [] });
  });
});
