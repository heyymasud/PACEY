// Butuh DB termigrasi.
import { afterAll, beforeEach, expect, test } from "vitest";
import { AiUnavailableError, type GenerateJson } from "../ai/client";
import { closeDb, withUser } from "../db";
import { dateText } from "../db/dates";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveSection } from "../profile";
import { SESSION_LIBRARY, type SessionKind } from "../rules/program";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "./errors";
import { moveSession } from "./move";
import { readAfterRide } from "./after-ride";
import { decideCard, expireCards } from "./cards";
import { requestReplacement as requestWith } from "./replace";

const NOW = new Date("2026-12-22T00:30:00Z"); // Selasa 07.30 WIB
const users: string[] = [];
let userId: string;
let ids: Record<string, string>;

/** Senin–Minggu; tanpa sesi di hari Minggu. */
const WEEK: [string, SessionKind, number][] = [["21", "istirahat", 0], ["22", "tempo", 60], ["23", "endurance", 45], ["24", "tempo", 60], ["25", "endurance", 45], ["26", "ride_panjang", 90]];

/** Uji di sini tidak pernah memanggil AI sungguhan. */
const offline: GenerateJson = async () => { throw new AiUnavailableError("mati"); };
const requestReplacement = (user: string, id: string, reason: "capek" | "waktu" | "nyeri", now: Date, generate = offline) => requestWith(user, id, reason, now, generate);

const read = () => withUser(userId, (trx) => trx.selectFrom("session").select(["id", dateText("date").as("date"), dateText("original_date").as("original"), "kind", "status", "duration_min", "replaces_session_id"]).orderBy("date").orderBy("id").execute());
const cardStatus = async (id: string) => (await withUser(userId, (trx) => trx.selectFrom("action_card").select("status").where("id", "=", id).executeTakeFirstOrThrow())).status;
const idOf = (day: string) => ids[day] ?? "0";

beforeEach(async () => {
  users.push((userId = await createTestUser()));
  await saveSection("schedule", userId, { days: [60, 60, 60, 60, 60, 120, 0].map((m) => ({ available: m > 0, maxMinutes: m })), longRideWeekday: 5, rideTime: "05:30" });
  ids = await withUser(userId, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "bangun", explanation: "x", source: "fallback", week_in_cycle: 1 }).returning("id").executeTakeFirstOrThrow();
    const rows = await trx.insertInto("session").values(WEEK.map(([day, kind, duration_min]) => ({
      program_week_id: id, user_id: userId, date: `2026-12-${day}`, kind, category: SESSION_LIBRARY[kind].category, duration_min, zone_target: SESSION_LIBRARY[kind].zone, explanation: "x",
    }))).returning(["id", dateText("date").as("date")]).execute();
    return Object.fromEntries(rows.map((row) => [row.date.slice(-2), row.id]));
  });
});
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("AC-PRG-05: geser sesi berat ke samping sesi berat lain ditolak, program tidak berubah", async () => {
  const before = await read();
  const error = await moveSession(userId, idOf("22"), "2026-12-23", NOW).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(RuleViolationError);
  expect(error).toMatchObject({ rules: ["BR-PRG-02"], message: expect.stringContaining("dua sesi berat berurutan") });
  expect(await read()).toEqual(before);
});

test("FR-PRG-06: bertukar hari; original_date hanya diisi saat geser pertama", async () => {
  await moveSession(userId, idOf("24"), "2026-12-25", NOW);
  await moveSession(userId, idOf("24"), "2026-12-24", NOW);
  await moveSession(userId, idOf("24"), "2026-12-25", NOW);
  const rows = await read();
  expect(rows.find(({ id }) => id === idOf("24"))).toMatchObject({ date: "2026-12-25", original: "2026-12-24", status: "digeser" });
  expect(rows.find(({ id }) => id === idOf("25"))).toMatchObject({ date: "2026-12-24", original: "2026-12-25", status: "digeser" });
});

test("BR-PRG-07: jadwal di Pengaturan tidak menahan geser ke hari pilihan pengguna", async () => {
  await moveSession(userId, idOf("26"), "2026-12-25", NOW); // 90 menit di hari 60
  await moveSession(userId, idOf("26"), "2026-12-27", NOW); // Minggu "tidak bisa"
  expect((await read()).find(({ id }) => id === idOf("26"))).toMatchObject({ date: "2026-12-27", status: "digeser", duration_min: 90 });
});

test("BR-PRG-13: hari yang dimatikan di tengah minggu tidak menahan ganti sesi", async () => {
  await saveSection("schedule", userId, { days: [60, 0, 60, 60, 60, 120, 0].map((m) => ({ available: m > 0, maxMinutes: m })), longRideWeekday: 5, rideTime: "05:30" });
  const card = await requestReplacement(userId, idOf("22"), "capek", NOW);
  expect(card.payload.to).toMatchObject({ kind: "pemulihan", durationMin: 45 });
  expect(await decideCard(userId, card.id, "accept", NOW)).toMatchObject({ status: "accepted" });
});

test("BR-PRG-07: minggu lain, hari lewat, sesi lewat, dan hari yang sudah ada ride ditolak", async () => {
  await expect(moveSession(userId, idOf("25"), "2026-12-28", NOW)).rejects.toBeInstanceOf(SessionStateError);
  await expect(moveSession(userId, idOf("25"), "2026-12-21", NOW)).rejects.toBeInstanceOf(SessionStateError);
  await expect(moveSession(userId, idOf("21"), "2026-12-25", NOW)).rejects.toBeInstanceOf(SessionStateError);
  await withUser(userId, (trx) => trx.insertInto("activity").values({ user_id: userId, intervals_id: "r", start_at: NOW, date_local: "2026-12-22", type: "Ride", is_cycling: true, moving_time_s: 3600 }).execute());
  await expect(moveSession(userId, idOf("25"), "2026-12-22", NOW)).rejects.toThrow("sudah ada ride");
});

test("setelah jam ride: tawaran tampil begitu sesinya selesai, dan harinya selalu kosong serta lolos aturan geser", async () => {
  const offer = (day: string, time: string, status = "terjadwal") => withUser(userId, async (trx) => {
    const session = (await trx.selectFrom("session").select(["id", "kind", "duration_min"]).where("id", "=", idOf(day)).executeTakeFirstOrThrow());
    return readAfterRide(trx, { id: session.id, kind: session.kind, status, durationMin: session.duration_min, rideTime: null }, { date: `2026-12-${day}`, timezone: "Asia/Jakarta", now: new Date(`2026-12-${day}T${time}:00+07:00`) });
  });
  expect(await offer("22", "06:30")).toBeNull(); // 05.30 + 60 menit
  expect(await offer("22", "06:31")).toEqual({ moveTo: "2026-12-27" }); // Minggu "tidak bisa", tetapi satu-satunya hari kosong (BR-PRG-07)
  expect(await offer("22", "06:31", "selesai")).toBeNull();
  expect(await offer("21", "20:00")).toBeNull(); // istirahat
  await withUser(userId, (trx) => trx.updateTable("session").set({ kind: "istirahat", category: "istirahat", duration_min: 0 }).where("id", "in", [idOf("23"), idOf("25")]).execute());
  expect(await offer("22", "20:00")).toEqual({ moveTo: "2026-12-27" }); // Rabu dan Jumat menempel Tempo Kamis
  await withUser(userId, (trx) => trx.updateTable("session").set({ kind: "endurance", zone_target: 2, category: "santai" }).where("id", "=", idOf("24")).execute());
  expect(await offer("22", "20:00")).toEqual({ moveTo: "2026-12-23" });
  const setRest = (days: string[], replaces: string | null) => withUser(userId, (trx) => trx.updateTable("session").set({ replaces_session_id: replaces }).where("id", "in", days.map(idOf)).execute());
  await setRest(["23", "25"], idOf("21")); // istirahat pilihan pengguna atau keselamatan
  expect(await offer("22", "20:00")).toEqual({ moveTo: "2026-12-27" });
  await setRest(["23", "25"], null);
  await moveSession(userId, idOf("22"), "2026-12-23", new Date("2026-12-22T20:00:00+07:00"));
  await withUser(userId, (trx) => trx.insertInto("activity").values({ user_id: userId, intervals_id: "r24", start_at: NOW, date_local: "2026-12-24", type: "Ride", is_cycling: true, moving_time_s: 3600 }).execute());
  expect(await offer("24", "20:00")).toBeNull(); // ride-nya sudah masuk
});

test("isolasi: sesi dan kartu pengguna lain tidak ditemukan", async () => {
  const card = await requestReplacement(userId, idOf("22"), "capek", NOW);
  const other = await createTestUser();
  users.push(other);
  await expect(moveSession(other, idOf("24"), "2026-12-25", NOW)).rejects.toBeInstanceOf(SessionNotFoundError);
  await expect(requestReplacement(other, idOf("24"), "capek", NOW)).rejects.toBeInstanceOf(SessionNotFoundError);
  await expect(decideCard(other, card.id, "accept", NOW)).rejects.toBeInstanceOf(SessionNotFoundError);
});

test("FR-PRG-07: program baru berubah setelah disetujui; keputusan kedua ditolak", async () => {
  const card = await requestReplacement(userId, idOf("22"), "capek", NOW);
  expect(card.payload.to).toMatchObject({ kind: "pemulihan", durationMin: 45 });
  expect((await read()).find(({ id }) => id === idOf("22"))?.status).toBe("terjadwal");
  const decision = await decideCard(userId, card.id, "accept", NOW);
  const rows = await read();
  expect(rows.find(({ id }) => id === idOf("22"))?.status).toBe("diganti");
  expect(rows.find((row) => row.replaces_session_id === idOf("22"))).toMatchObject({ date: "2026-12-22", kind: "pemulihan", duration_min: 45, status: "terjadwal", id: decision.status === "accepted" ? decision.sessionId : "" });
  await expect(decideCard(userId, card.id, "accept", NOW)).rejects.toBeInstanceOf(SessionStateError);
});

test("tolak, usulan baru, dan program yang berubah sesudah usulan", async () => {
  const first = await requestReplacement(userId, idOf("22"), "capek", NOW);
  const second = await requestReplacement(userId, idOf("22"), "nyeri", NOW);
  expect(await cardStatus(first.id)).toBe("expired");
  expect(await decideCard(userId, second.id, "reject", NOW)).toEqual({ status: "rejected" });
  const third = await requestReplacement(userId, idOf("22"), "waktu", NOW);
  await withUser(userId, (trx) => trx.updateTable("session").set({ status: "dibatalkan" }).where("id", "=", idOf("22")).execute());
  expect(await decideCard(userId, third.id, "accept", NOW)).toEqual({ status: "invalid", rules: ["BR-PRG-14"] });
  expect(await cardStatus(third.id)).toBe("invalid");
});

test("BR-PRG-12: program terkunci tidak bisa diubah", async () => {
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ locked_reason: "skrining", locked_at: NOW }).execute());
  await expect(moveSession(userId, idOf("24"), "2026-12-25", NOW)).rejects.toBeInstanceOf(SessionStateError);
});

/** Lewat RLS: kartu milik uji lain yang berjalan bersamaan tidak ikut tertutup. */
const expireOwn = (now: Date) => withUser(userId, (trx) => expireCards(now, trx));

test("§ 6.3: kartu kedaluwarsa setelah 48 jam atau setelah tanggal sesi lewat", async () => {
  const today = await requestReplacement(userId, idOf("22"), "capek", NOW);
  const later = await requestReplacement(userId, idOf("26"), "capek", NOW);
  await expireOwn(new Date("2026-12-22T16:59:00Z")); // 23.59 WIB
  expect([await cardStatus(today.id), await cardStatus(later.id)]).toEqual(["pending", "pending"]);
  await expireOwn(new Date("2026-12-22T17:01:00Z")); // 00.01 WIB
  expect([await cardStatus(today.id), await cardStatus(later.id)]).toEqual(["expired", "pending"]);
  const late = new Date("2026-12-24T00:31:00Z");
  await expect(decideCard(userId, later.id, "accept", late)).rejects.toBeInstanceOf(SessionStateError);
  await expireOwn(late);
  expect(await cardStatus(later.id)).toBe("expired");
});
