// Usulan level fueling Terlatih dari ride sampai rencana (FR-FUE-06, BR-FUE-02). Butuh DB termigrasi.
import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { readSessionFueling, setStandardLevel } from "../fueling";
import { loadToday } from "../today";
import { decideCard } from "./cards";
import { proposeFuelLevel } from "./fueling-card";

const NOW = new Date("2026-12-22T03:00:00Z");
const later = (days: number) => new Date(NOW.getTime() + days * 86_400_000);
const users: string[] = [];
let userId = "";

async function addRides(count: number, minutes: number) {
  await withUser(userId, (trx) => trx.insertInto("activity").values(Array.from({ length: count }, (_, i) => ({
    user_id: userId, intervals_id: randomUUID(), type: "Ride", is_cycling: true, start_at: later(-i - 1), date_local: later(-i - 1).toISOString().slice(0, 10), moving_time_s: minutes * 60,
  }))).execute());
}
const setCtl = (ctl: number) => withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date: "2026-12-21", ctl }).onConflict((oc) => oc.columns(["user_id", "date"]).doUpdateSet({ ctl })).execute());
const propose = (now = NOW) => withUser(userId, (trx) => proposeFuelLevel(trx, userId, now));
const card = async (now = NOW) => (await loadToday(userId, now, { fetch: async () => { throw new Error("tanpa jaringan"); } } as never)).fuelLevelCard;
const plan = (durationMin: number) => withUser(userId, async (trx) => (await readSessionFueling(trx, { kind: "ride_panjang", durationMin, startMin: 330, heatIndexC: null })).plan.carbs);

beforeEach(async () => { users.push((userId = await createTestUser())); });
afterAll(async () => { await deleteTestUsers(users); await closeDb(); });

test("BR-FUE-02: ditawarkan saat CTL dan ride panjang cukup, berlaku setelah Setuju, hanya di atas 150 menit", async () => {
  await setCtl(50);
  await addRides(5, 151);
  await addRides(1, 150);
  await propose();
  expect(await card()).toBeNull();
  await addRides(1, 200);
  await propose();
  await propose(); // ride yang sama diproses ulang
  const offer = await card();
  expect(offer).toMatchObject({ ctl: 50, longRides: 6 });
  expect(await plan(200)).toMatchObject({ gPerHour: 60, trained: null });
  expect(await decideCard(userId, offer?.id ?? "0", "accept", NOW)).toEqual({ status: "accepted", sessionId: null });
  expect(await plan(200)).toMatchObject({ gPerHour: 90, trained: "berlaku" });
  expect(await plan(150)).toMatchObject({ gPerHour: 60, trained: null });
  expect(await card()).toBeNull();
  await setStandardLevel(userId, NOW);
  expect(await plan(200)).toMatchObject({ gPerHour: 60 });
  await propose(later(1));
  expect(await card(later(1))).toBeNull(); // dikembalikan = ditolak
  await propose(later(56));
  expect(await card(later(56))).not.toBeNull();
});

test("kondisi medis yang datang belakangan membatalkan usulan", async () => {
  await setCtl(60);
  await addRides(6, 180);
  await propose();
  const offer = await card();
  await withUser(userId, (trx) => trx.insertInto("screening").values({ user_id: userId, questionnaire_version: "uji", answers: "{}", result: "berisiko", has_medical_condition: true }).execute());
  expect(await card()).toBeNull();
  expect(await decideCard(userId, offer?.id ?? "0", "accept", NOW)).toMatchObject({ status: "invalid" });
  expect(await plan(200)).toBeNull();
});
