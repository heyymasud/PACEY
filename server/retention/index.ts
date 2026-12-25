// retention.daily (arsitektur § 5): hapus akun yang diminta (BR-ADM-03) dan obrolan lebih dari 12 bulan setelah diringkas (BR-ADM-04).
import { type GenerateJson, generateJson } from "../ai/client";
import { summarizeChat } from "../ai/summary";
import { readVoice } from "../ai/voice";
import { getSystemDb, withUser } from "../db";
import { logger } from "../logger";
import { readForgetCutoff, saveMemory } from "../memory";
import { detectRedFlag } from "../rules/red-flag";
import { loadRedFlagTerms } from "../safety/red-flag";

const CHAT_MONTHS = 12;
const BATCH = 40;
/** ponytail: sisanya malam berikutnya; naikkan bila tunggakan satu pengguna bertahan berhari-hari. */
const MAX_BATCHES = 5;
const AI_TIMEOUT_MS = 60_000;

/** Satu yang gagal tidak menahan yang lain; semuanya dicoba lagi malam berikutnya. */
async function forEachUser(userIds: string[], task: string, run: (userId: string) => Promise<void>): Promise<void> {
  for (const userId of userIds) {
    await run(userId).then(() => logger.info({ userId, task }, "retensi selesai"), (err: unknown) => logger.error({ err, userId, task }, "retensi gagal"));
  }
}

/** Semua tabel pengguna ikut terhapus lewat FK. Yang tersisa: catatan permintaan ini dan biaya AI tanpa identitas. */
async function deleteAccount(userId: string, now: Date): Promise<void> {
  await getSystemDb().transaction().execute(async (trx) => {
    await trx.deleteFrom("user").where("id", "=", userId).execute();
    await trx.updateTable("account_deletion").set({ completed_at: now }).where("user_id", "=", userId).execute();
  });
}

/** true = masih ada sisa. Gejala darurat dan obrolan sebelum ingatan dihapus tidak dikirim ke AI (BR-SAF-03, BR-CHT-05), tetapi ikut dihapus. */
async function shrinkChat(userId: string, oldest: Date, now: Date, generate: GenerateJson): Promise<boolean> {
  const { rows, cutoff, voice } = await withUser(userId, async (trx) => ({
    voice: await readVoice(trx),
    rows: await trx.selectFrom("chat_message").select(["id", "role", "content", "kind", "created_at"]).where("created_at", "<", oldest).orderBy("id").limit(BATCH).execute(),
    cutoff: await readForgetCutoff(trx),
  }));
  if (rows.length === 0) return false;
  const usable = rows.filter(({ kind, created_at }) => kind !== "bendera_merah" && !(cutoff && created_at <= cutoff));
  const items = usable.length === 0 ? [] : await summarizeChat(usable, { userId, language: voice.language, generate, signal: AbortSignal.timeout(AI_TIMEOUT_MS) });
  const terms = await loadRedFlagTerms();
  await withUser(userId, async (trx) => {
    for (const content of items) if (detectRedFlag(content, terms) === null) await saveMemory(trx, userId, { category: "ringkasan", content }, now, now);
    await trx.deleteFrom("chat_message").where("id", "in", rows.map(({ id }) => id)).execute();
  });
  return rows.length === BATCH;
}

export async function runRetention({ now = new Date(), generate = generateJson }: { now?: Date; generate?: GenerateJson } = {}): Promise<void> {
  const db = getSystemDb();
  const deletions = await db.selectFrom("account_deletion").select("user_id").where("completed_at", "is", null).execute();
  await forEachUser(deletions.map(({ user_id }) => user_id), "hapus akun", (userId) => deleteAccount(userId, now));

  const oldest = new Date(now);
  oldest.setUTCMonth(oldest.getUTCMonth() - CHAT_MONTHS);
  const chatters = await db.selectFrom("chat_message").select("user_id").distinct().where("created_at", "<", oldest).execute();
  await forEachUser(chatters.map(({ user_id }) => user_id), "ringkas obrolan", async (userId) => {
    for (let batch = 0; batch < MAX_BATCHES; batch++) if (!(await shrinkChat(userId, oldest, now, generate))) return;
  });
}
