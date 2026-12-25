// Web push (arsitektur § 3.3e; FR-NTF-01, AC-NTF-01). Notifikasi selalu ditulis dulu ke tabel; push hanya salinannya.
import { t } from "../i18n";
import { sendNotification, WebPushError } from "web-push";
import { z } from "zod";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import { logger } from "../logger";

const MAX_AGE_MS = 3_600_000;
const TTL_S = 86_400;
const TIMEOUT_MS = 10_000;
const QUIET_FROM_MIN = 21 * 60;
const QUIET_UNTIL_MIN = 5 * 60;
const GONE = [404, 410];

/** Layanan push browser yang dikenal: server tidak boleh disuruh mengirim ke alamat sembarang (SSRF). */
const PUSH_HOST = /^(?:fcm\.googleapis\.com|(?:[\w-]+\.)*push\.services\.mozilla\.com|(?:[\w-]+\.)*push\.apple\.com|(?:[\w-]+\.)*notify\.windows\.com)$/;
const isPushEndpoint = (value: string) => {
  const url = URL.parse(value);
  return url?.protocol === "https:" && url.port === "" && PUSH_HOST.test(url.hostname);
};

export const subscriptionSchema = z.object({
  endpoint: z.string().max(1000).refine(isPushEndpoint, "Layanan push tidak dikenal."),
  keys: z.object({ p256dh: z.base64url().max(200), auth: z.base64url().max(100) }),
});
export type Subscription = z.infer<typeof subscriptionSchema>;

/** Browser ini masih terdaftar untuk akun lain; klien harus membuat langganan baru. */
export class SubscriptionTakenError extends Error {}

/** null = kunci VAPID belum dipasang di server ini. */
export const getPublicKey = () => process.env.VAPID_PUBLIC_KEY || null;

function getVapid() {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT: subject } = process.env;
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

/** Perangkat baru mendapat notifikasi uji supaya terbukti sampai. true = baru didaftarkan. */
export async function saveSubscription(userId: string, { endpoint, keys }: Subscription): Promise<boolean> {
  return withUser(userId, async (trx) => {
    const saved = await trx.insertInto("push_subscription").values({ user_id: userId, endpoint, ...keys }).onConflict((oc) => oc.column("endpoint").doNothing()).returning("id").executeTakeFirst();
    if (!saved) {
      if (await trx.selectFrom("push_subscription").select("id").where("endpoint", "=", endpoint).executeTakeFirst()) return false;
      throw new SubscriptionTakenError();
    }
    await trx.insertInto("notification").values({ user_id: userId, kind: "uji", title: t("Notifikasi PACEY aktif"), body: t("Kabar ulasan ride dan program barumu akan muncul di sini."), url: "/notifikasi" }).execute();
    return true;
  });
}

export type PushPayload = { title: string; body: string; url: string; silent: boolean };
export type SendPush = (subscription: Subscription, payload: PushPayload) => Promise<void>;

const sendWebPush: SendPush = async (subscription, payload) => {
  const vapidDetails = getVapid();
  if (!vapidDetails) throw new Error("kunci VAPID kosong");
  await sendNotification(subscription, JSON.stringify(payload), { vapidDetails, TTL: TTL_S, timeout: TIMEOUT_MS });
};

/** Ambil dan tandai sekaligus, supaya dua job yang selesai bersamaan tidak mengirim dobel. Notifikasi sebelum perangkat didaftarkan tidak dikirim. */
async function claimPending(userId: string, now: Date) {
  return withUser(userId, async (trx) => {
    const subscriptions = await trx.selectFrom("push_subscription").select(["id", "endpoint", "p256dh", "auth", "created_at"]).execute();
    const since = subscriptions.length > 0 ? Math.min(...subscriptions.map(({ created_at }) => created_at.getTime())) : null;
    if (since === null) return null;
    const notifications = await trx.updateTable("notification").set({ push_status: "gagal" }).where("push_status", "=", "tidak_ada")
      .where("created_at", ">=", new Date(Math.max(since, now.getTime() - MAX_AGE_MS))).returning(["id", "title", "body", "url", "created_at"]).execute();
    if (notifications.length === 0) return null;
    const { minutes } = await readLocalClock(trx, now);
    return { subscriptions, notifications, silent: minutes >= QUIET_FROM_MIN || minutes < QUIET_UNTIL_MIN };
  });
}

/** Kirim notifikasi yang belum dikirim ke semua perangkat pengguna. */
export async function sendPending(userId: string, { send = sendWebPush, now = new Date() }: { send?: SendPush; now?: Date } = {}): Promise<void> {
  if (!getVapid()) return;
  const claimed = await claimPending(userId, now);
  if (!claimed) return;
  const { subscriptions, notifications, silent } = claimed;
  for (const { id, title, body, url, created_at } of notifications) {
    const targets = subscriptions.filter((subscription) => subscription.created_at <= created_at);
    const results = await Promise.all(targets.map(async ({ id: subscriptionId, endpoint, p256dh, auth }) => {
      try {
        await send({ endpoint, keys: { p256dh, auth } }, { title, body, url: url ?? "/notifikasi", silent });
        return true;
      } catch (error) {
        const statusCode = error instanceof WebPushError ? error.statusCode : null;
        if (statusCode !== null && GONE.includes(statusCode)) await withUser(userId, (trx) => trx.deleteFrom("push_subscription").where("id", "=", subscriptionId).execute());
        logger.warn({ userId, statusCode, reason: statusCode === null && error instanceof Error ? error.message : undefined }, "push gagal");
        return false;
      }
    }));
    if (results.includes(true)) await withUser(userId, (trx) => trx.updateTable("notification").set({ push_status: "terkirim" }).where("id", "=", id).execute());
  }
}
