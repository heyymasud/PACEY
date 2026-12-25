// Unggah file ride (FR-DAT-07, UF-15). Butuh DB termigrasi; intervals.icu dipalsukan, unggahan nyata = V-07.
import { randomBytes } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveConnection } from "../intervals/connection";
import { IntervalsUnavailableError, NotConnectedError } from "../intervals/errors";
import { stubIntervals } from "../intervals/test-fetch";
import { MAX_UPLOAD_BYTES, uploadRide, UploadFileError, UploadNotAllowedError } from "./index";

const GPX = Buffer.from('<?xml version="1.0"?>\n<gpx version="1.1"><trk/></gpx>');
const FIT = Buffer.concat([Buffer.from([14, 16, 0, 0, 0, 0, 0, 0]), Buffer.from(".FIT"), Buffer.alloc(20)]);
const SENT = { "/athlete/0/activities": { icu_athlete_id: "i1", id: "a9", activities: [{ icu_athlete_id: "i1", id: "a9" }] } };
beforeAll(() => vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64")));
const users: string[] = [];
let userId = "";
const connect = (id: string, scopes?: string[]) => saveConnection(id, { method: scopes ? "oauth" : "api_key", token: "t", athleteId: `i${randomBytes(6).readUIntBE(0, 6)}`, scopes });
const saved = (id = userId) => withUser(id, (trx) => trx.selectFrom("upload").select(["intervals_id", "sha256"]).execute());

beforeEach(async () => { users.push((userId = await createTestUser())); });
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => { await deleteTestUsers(users); await closeDb(); });

test("terkirim sekali; file yang sama tidak dikirim lagi, juga setelah koneksi diputus", async () => {
  await connect(userId, ["ACTIVITY:READ", "ACTIVITY:WRITE", "WELLNESS:READ", "SETTINGS:WRITE"]);
  const calls = stubIntervals(SENT);
  expect(await uploadRide(userId, GPX)).toEqual({ duplicate: false });
  expect(await uploadRide(userId, GPX)).toEqual({ duplicate: true });
  expect(calls).toHaveLength(1);
  expect(calls[0]?.headers.get("content-type")).toBeNull(); // fetch menulis boundary-nya sendiri
  expect(await saved()).toMatchObject([{ intervals_id: "a9" }]);
  expect(await uploadRide(userId, FIT)).toEqual({ duplicate: false });
});

test("isolasi: unggahan pengguna lain tidak terlihat dan tidak dianggap sudah pernah", async () => {
  stubIntervals(SENT);
  await connect(userId);
  await uploadRide(userId, GPX);
  const other = await createTestUser();
  users.push(other);
  expect(await saved(other)).toEqual([]);
  await connect(other);
  expect(await uploadRide(other, GPX)).toEqual({ duplicate: false });
  await expect(withUser(other, (trx) => trx.insertInto("upload").values({ user_id: userId, sha256: "0".repeat(64) }).execute())).rejects.toThrow();
});

test("bukan FIT/GPX, kosong, atau terlalu besar → ditolak tanpa menghubungi intervals.icu", async () => {
  await connect(userId);
  const calls = stubIntervals(SENT);
  for (const bytes of [Buffer.alloc(0), Buffer.from("%PDF-1.7"), Buffer.from("<html>gpx</html>"), Buffer.alloc(MAX_UPLOAD_BYTES + 1)]) await expect(uploadRide(userId, bytes)).rejects.toBeInstanceOf(UploadFileError);
  expect(calls).toHaveLength(0);
});

test("belum terhubung atau tanpa izin unggah → ditolak; izin ditolak intervals.icu tidak memutus koneksi", async () => {
  await expect(uploadRide(userId, GPX)).rejects.toBeInstanceOf(NotConnectedError);
  await connect(userId, ["ACTIVITY:READ", "WELLNESS:READ", "SETTINGS:WRITE"]);
  const calls = stubIntervals(SENT);
  await expect(uploadRide(userId, GPX)).rejects.toBeInstanceOf(UploadNotAllowedError);
  expect(calls).toHaveLength(0);
  const other = await createTestUser();
  users.push(other);
  await connect(other, ["ACTIVITY:WRITE"]);
  stubIntervals({ "/athlete/0/activities": () => new Response("", { status: 403 }) });
  await expect(uploadRide(other, GPX)).rejects.toBeInstanceOf(UploadNotAllowedError);
  expect((await withUser(other, (trx) => trx.selectFrom("connection").select("status").executeTakeFirstOrThrow())).status).toBe("terhubung");
});

test("gagal terkirim tidak dicatat, jadi boleh dicoba lagi", async () => {
  await connect(userId);
  stubIntervals({ "/athlete/0/activities": () => new Response("", { status: 500 }) });
  await expect(uploadRide(userId, GPX)).rejects.toBeInstanceOf(IntervalsUnavailableError);
  stubIntervals({ "/athlete/0/activities": () => new Response("", { status: 422 }) });
  await expect(uploadRide(userId, GPX)).rejects.toBeInstanceOf(UploadFileError);
  expect(await saved()).toEqual([]);
  stubIntervals(SENT);
  expect(await uploadRide(userId, GPX)).toEqual({ duplicate: false });
});
