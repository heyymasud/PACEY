// Butuh DB termigrasi. Layanan push palsu.
import { WebPushError } from "web-push";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { loadNotifications, markRead } from "../notification";
import { type PushPayload, saveSubscription, sendPending, type SendPush, subscriptionSchema, SubscriptionTakenError } from "./index";

const users: string[] = [];
let userId: string;
let device = 0;
let sent: { endpoint: string; payload: PushPayload }[];

const subscription = () => ({ endpoint: `https://fcm.googleapis.com/fcm/send/uji-${process.pid}-${Date.now()}-${++device}`, keys: { p256dh: "kunciku1", auth: "rahasia1" } });
const send: SendPush = async ({ endpoint }, payload) => { sent.push({ endpoint, payload }); };
const failWith = (statusCode: number): SendPush => async ({ endpoint }) => { throw new WebPushError("gagal", statusCode, {}, "", endpoint); };
const notify = (title: string, values: { created_at?: Date } = {}) => withUser(userId, (trx) => trx.insertInto("notification").values({ user_id: userId, kind: "x", title, body: "isi", url: "/insight/1", ...values }).execute());
const statuses = () => withUser(userId, async (trx) => (await trx.selectFrom("notification").select("push_status").orderBy("id").execute()).map(({ push_status }) => push_status));
const devices = () => withUser(userId, async (trx) => (await trx.selectFrom("push_subscription").select("id").execute()).length);

beforeAll(() => { for (const name of ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"]) vi.stubEnv(name, "uji"); });
beforeEach(async () => { users.push((userId = await createTestUser())); sent = []; });
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("AC-NTF-01: perangkat baru mendapat notifikasi uji; daftar ulang tidak mengirim lagi", async () => {
  const phone = subscription();
  expect(await saveSubscription(userId, phone)).toBe(true);
  expect(await saveSubscription(userId, phone)).toBe(false);
  await sendPending(userId, { send });
  expect(sent).toEqual([{ endpoint: phone.endpoint, payload: expect.objectContaining({ title: "Notifikasi PACEY aktif", url: "/notifikasi" }) }]);
  expect(await statuses()).toEqual(["terkirim"]);
});

test("dua job selesai bersamaan → tiap notifikasi dikirim sekali per perangkat", async () => {
  await saveSubscription(userId, subscription());
  await saveSubscription(userId, subscription());
  await notify("Analisa ride-mu siap");
  await Promise.all([sendPending(userId, { send }), sendPending(userId, { send })]);
  expect(sent.filter(({ payload }) => payload.title === "Analisa ride-mu siap")).toHaveLength(2);
});

test("404/410 → langganan dihapus; galat lain dibiarkan; notifikasinya tetap ada di kotak", async () => {
  await saveSubscription(userId, subscription());
  await sendPending(userId, { send: failWith(500) });
  expect(await devices()).toBe(1);
  await notify("kedua");
  await sendPending(userId, { send: failWith(410) });
  expect(await devices()).toBe(0);
  expect(await statuses()).toEqual(["gagal", "gagal"]);
  expect((await loadNotifications(userId)).items).toHaveLength(2);
});

test("yang lama, atau sebelum perangkat didaftarkan, tidak dikirim", async () => {
  await notify("sebelum");
  await saveSubscription(userId, subscription());
  await notify("basi", { created_at: new Date(Date.now() - 2 * 3_600_000) });
  await sendPending(userId, { send });
  expect(sent.map(({ payload }) => payload.title)).toEqual(["Notifikasi PACEY aktif"]);
});

test.each([["2026-12-22T14:00:00Z", true], ["2026-12-22T21:59:00Z", true], ["2026-12-22T22:00:00Z", false], ["2026-12-22T13:59:00Z", false]])("tanpa suara 21.00–05.00 WIB: %s → %s", async (now, silent) => {
  await saveSubscription(userId, subscription());
  await withUser(userId, async (trx) => {
    await trx.updateTable("push_subscription").set({ created_at: new Date(now) }).execute();
    await trx.updateTable("notification").set({ created_at: new Date(now) }).execute();
  });
  await sendPending(userId, { send, now: new Date(now) });
  expect(sent[0]?.payload.silent).toBe(silent);
});

test("hanya layanan push yang dikenal", () => {
  const isValid = (endpoint: string) => subscriptionSchema.safeParse({ ...subscription(), endpoint }).success;
  expect(["https://fcm.googleapis.com/fcm/send/a", "https://web.push.apple.com/a", "https://updates.push.services.mozilla.com/wpush/a", "https://sg2p.notify.windows.com/w"].every(isValid)).toBe(true);
  expect(["http://fcm.googleapis.com/a", "https://localhost/a", "https://fcm.googleapis.com.jahat.id/a", "https://fcm.googleapis.com:8080/a", "https://jahatpush.apple.com/a", "bukan"].some(isValid)).toBe(false);
});

test("tandai dibaca per layar lalu semuanya; isolasi antar pengguna", async () => {
  await notify("a");
  await saveSubscription(userId, subscription());
  expect(await markRead(userId, "/insight/1")).toEqual({ unread: 1 });
  expect((await loadNotifications(userId)).items.map(({ isNew }) => isNew)).toEqual([true, false]);
  const other = await createTestUser();
  users.push(other);
  expect((await loadNotifications(other)).items).toEqual([]);
  expect(await markRead(other)).toEqual({ unread: 0 });
  expect(await markRead(userId)).toEqual({ unread: 0 });
});

test("browser yang masih terdaftar untuk akun lain ditolak", async () => {
  const phone = subscription();
  await saveSubscription(userId, phone);
  const other = await createTestUser();
  users.push(other);
  await expect(saveSubscription(other, phone)).rejects.toBeInstanceOf(SubscriptionTakenError);
});
