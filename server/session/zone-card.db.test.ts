// Usulan zona HR dari ride sampai intervals.icu (FR-DAT-06, AC-DAT-04). Butuh DB termigrasi; intervals.icu dipalsukan.
import { randomBytes } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { processActivity } from "../activities";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveConnection } from "../intervals/connection";
import { IntervalsDeniedError, IntervalsUnavailableError } from "../intervals/errors";
import { fakeActivity, stubIntervals } from "../intervals/test-fetch";
import { reportRedFlag } from "../safety/red-flag";
import { loadToday } from "../today";
import { decideCard } from "./cards";
import { SessionNotFoundError } from "./errors";

const NOW = new Date("2026-12-21T03:00:00Z");
const OLD = { maxHr: 180, zones: [126, 144, 162, 171, 180] };
const NEW = { maxHr: 190, zones: [133, 152, 171, 181, 190] };
const users: string[] = [];
let userId = "";
/** Pengaturan Ride di intervals.icu palsu dan isi PUT yang diterimanya. */
let remote: { max_hr: number; hr_zones: number[]; ftp: number };
let writes: unknown[];
let writeStatus = 200;
/** Dijalankan saat permintaan tulis sedang ditunggu. */
let duringWrite: () => Promise<unknown>;

const ride = (bpm: number, values: Record<string, unknown> = {}) => ({
  "/activity/a1": fakeActivity("a1", values),
  "/activity/a1/streams.json": [
    { type: "time", data: Array.from({ length: 60 }, (_, i) => i) },
    { type: "heartrate", data: Array.from({ length: 60 }, (_, i) => (i < 40 ? bpm - 15 : bpm)) },
    { type: "velocity_smooth", data: Array.from({ length: 60 }, () => 6) },
  ],
});
/** Proses ride `a1` dari awal, seperti saat intervals.icu menghitungnya ulang. */
async function processRide(bpm: number, values: Record<string, unknown> = {}) {
  stubIntervals(ride(bpm, values));
  const replaced = globalThis.fetch;
  vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
    if (!input.includes("/sport-settings/Ride")) return replaced(input, init);
    if (init?.method !== "PUT") return Response.json(remote);
    await duringWrite();
    if (writeStatus !== 200) return new Response("ditolak", { status: writeStatus });
    const body = JSON.parse(String(init.body)) as object;
    writes.push(body);
    remote = { ...remote, ...body };
    return Response.json(remote);
  });
  await withUser(userId, (trx) => trx.updateTable("activity").set({ processed_at: null }).execute());
  await processActivity(userId, "a1", NOW);
}
const readCard = async () => (await loadToday(userId, NOW)).zoneCard;
const readCardId = async () => (await readCard())?.id ?? "0";
const readZones = () => withUser(userId, (trx) => trx.selectFrom("connection").select(["max_hr", "hr_zones"]).executeTakeFirstOrThrow());

beforeAll(() => vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64")));
beforeEach(async () => {
  users.push((userId = await createTestUser()));
  await saveConnection(userId, { method: "api_key", token: "kunci", athleteId: `i${randomBytes(6).readUIntBE(0, 6)}` });
  await withUser(userId, (trx) => trx.updateTable("connection").set({ max_hr: OLD.maxHr, hr_zones: OLD.zones }).execute());
  remote = { max_hr: OLD.maxHr, hr_zones: OLD.zones, ftp: 200 };
  writes = [];
  writeStatus = 200;
  duringWrite = () => Promise.resolve();
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("Setuju menulis zona ke intervals.icu, menyimpannya, dan nilai lama tetap tercatat", async () => {
  await processRide(190);
  expect(await readCard()).toMatchObject({ date: "2026-12-21", from: { maxHr: 180, zone2Max: 144 }, to: { maxHr: 190, zone2Max: 152 } });
  expect(writes).toEqual([]);
  expect(await decideCard(userId, await readCardId(), "accept", NOW)).toEqual({ status: "accepted", sessionId: null });
  expect(writes).toEqual([{ max_hr: NEW.maxHr, hr_zones: NEW.zones }]);
  expect(await readZones()).toEqual({ max_hr: NEW.maxHr, hr_zones: NEW.zones });
  expect(await readCard()).toBeNull();
  const saved = await withUser(userId, (trx) => trx.selectFrom("action_card").select("payload").executeTakeFirstOrThrow());
  expect(saved.payload).toMatchObject({ from: OLD, to: NEW });
});

test("AC-DAT-04: Tolak tidak mengubah zona; ride yang sama tidak mengusulkan lagi, HR yang lebih tinggi iya", async () => {
  await processRide(190);
  expect(await decideCard(userId, await readCardId(), "reject", NOW)).toEqual({ status: "rejected" });
  expect(writes).toEqual([]);
  expect(remote.max_hr).toBe(OLD.maxHr);
  expect(await readZones()).toEqual({ max_hr: OLD.maxHr, hr_zones: OLD.zones });
  await processRide(190);
  expect(await readCard()).toBeNull();
  await processRide(192);
  expect((await readCard())?.to.maxHr).toBe(192);
});

test("maksimal satu usulan: yang lebih tinggi menggantikan, yang lebih rendah diabaikan", async () => {
  await processRide(190);
  const first = await readCardId();
  await processRide(186);
  expect(await readCardId()).toBe(first);
  await processRide(195);
  expect((await readCard())?.to.maxHr).toBe(195);
  const pending = await withUser(userId, (trx) => trx.selectFrom("action_card").select("id").where("status", "=", "pending").execute());
  expect(pending).toHaveLength(1);
});

test("tanpa usulan: selisih ≤3 bpm, MTB dengan sensor pergelangan, atau zona belum dikenal", async () => {
  await processRide(183);
  await processRide(190, { type: "MountainBikeRide" });
  expect(await readCard()).toBeNull();
  await withUser(userId, (trx) => trx.updateTable("connection").set({ max_hr: null, hr_zones: [] }).execute());
  await processRide(190);
  expect(await readCard()).toBeNull();
});

test("zona sudah diubah di intervals.icu sejak usulan dibuat → tidak berlaku, tidak ditulis", async () => {
  await processRide(190);
  remote = { ...remote, max_hr: 185 };
  expect(await decideCard(userId, await readCardId(), "accept", NOW)).toMatchObject({ status: "invalid" });
  expect(writes).toEqual([]);
  expect((await readZones()).max_hr).toBe(OLD.maxHr);
});

test("intervals.icu gagal → kartu tetap menunggu dan bisa dicoba lagi; yang sudah tertulis tidak ditulis dua kali", async () => {
  await processRide(190);
  const cardId = await readCardId();
  writeStatus = 500;
  await expect(decideCard(userId, cardId, "accept", NOW)).rejects.toBeInstanceOf(IntervalsUnavailableError);
  expect(await readCardId()).toBe(cardId);
  expect((await readZones()).max_hr).toBe(OLD.maxHr);
  writeStatus = 200;
  remote = { ...remote, max_hr: NEW.maxHr, hr_zones: NEW.zones };
  expect(await decideCard(userId, cardId, "accept", NOW)).toMatchObject({ status: "accepted" });
  expect(writes).toEqual([]);
  expect((await readZones()).max_hr).toBe(NEW.maxHr);
});

test("jaringan tidak menahan kunci: gejala darurat tercatat saat zona sedang ditulis, dan zona yang tertulis tetap disimpan", async () => {
  await processRide(190);
  duringWrite = () => reportRedFlag(userId, { symptoms: ["nyeri_dada"] }, NOW);
  expect(await decideCard(userId, await readCardId(), "accept", NOW)).toMatchObject({ status: "accepted" });
  expect(await withUser(userId, (trx) => trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow())).toEqual({ locked_reason: "bendera_merah" });
  expect((await readZones()).max_hr).toBe(NEW.maxHr);
});

test("Setuju dua kali bersamaan: keduanya berhasil atau yang kedua ditolak, dan zonanya tetap satu nilai", async () => {
  await processRide(190);
  const cardId = await readCardId();
  const results = await Promise.allSettled([decideCard(userId, cardId, "accept", NOW), decideCard(userId, cardId, "accept", NOW)]);
  expect(results.some(({ status }) => status === "fulfilled")).toBe(true);
  expect(remote).toMatchObject({ max_hr: NEW.maxHr, hr_zones: NEW.zones, ftp: 200 });
  expect((await readZones()).max_hr).toBe(NEW.maxHr);
});

test.each([[403, "terhubung"], [401, "terputus"]])("intervals.icu menjawab %i saat menulis → pesan jelas, koneksi %s", async (status, connection) => {
  await processRide(190);
  writeStatus = status;
  await expect(decideCard(userId, await readCardId(), "accept", NOW)).rejects.toBeInstanceOf(IntervalsDeniedError);
  expect(await withUser(userId, (trx) => trx.selectFrom("connection").select(["status", "max_hr"]).executeTakeFirstOrThrow())).toEqual({ status: connection, max_hr: OLD.maxHr });
});

test("tidak tampil saat koneksi terputus atau program terkunci; kartu pengguna lain tidak ditemukan", async () => {
  await processRide(190);
  const cardId = await readCardId();
  const other = await createTestUser();
  users.push(other);
  await expect(decideCard(other, cardId, "accept", NOW)).rejects.toBeInstanceOf(SessionNotFoundError);
  await withUser(userId, (trx) => trx.updateTable("connection").set({ status: "terputus" }).execute());
  expect(await readCard()).toBeNull();
  await withUser(userId, (trx) => trx.updateTable("connection").set({ status: "terhubung" }).execute());
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ locked_reason: "bendera_merah", locked_at: NOW }).execute());
  expect(await readCard()).toBeNull();
});
