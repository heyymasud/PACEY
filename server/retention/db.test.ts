// retention.daily terhadap DB termigrasi; AI selalu tiruan.
import { sql } from "kysely";
import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { requestDeletion, saveConsent } from "../account";
import { AiUnavailableError, type GenerateJson } from "../ai/client";
import { closeDb, getOwnerPool, getSystemDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { loadMemories } from "../memory";
import { runRetention } from "./index";

const users: string[] = [];
const NOW = new Date();
const monthsAgo = (months: number) => { const date = new Date(NOW); date.setUTCMonth(date.getUTCMonth() - months); return date; };
let userId = "";
const summarize = (...items: string[]) => vi.fn(async () => ({ ingatan: items })) as unknown as GenerateJson & ReturnType<typeof vi.fn>;
const say = (content: string, months: number, kind?: string) => withUser(userId, (trx) => trx.insertInto("chat_message").values({ user_id: userId, role: "user", content, ...(kind && { kind }), created_at: monthsAgo(months) }).execute());
const messages = async () => (await withUser(userId, (trx) => trx.selectFrom("chat_message").select("content").orderBy("id").execute())).map(({ content }) => content);
const memories = async () => JSON.stringify(await withUser(userId, (trx) => trx.selectFrom("memory").select(["category", "content"]).execute()));
const promptOf = (generate: ReturnType<typeof vi.fn>) => JSON.stringify(generate.mock.calls.filter(([request]) => request.userId === userId));

beforeEach(async () => { users.push((userId = await createTestUser())); });
afterAll(async () => {
  await getSystemDb().deleteFrom("account_deletion").where("user_id", "in", users).execute();
  await deleteTestUsers(users);
  await closeDb();
});

/** Semua tabel yang menunjuk pengguna, supaya tabel baru ikut terperiksa. */
async function rowsOf(id: string): Promise<string[]> {
  const { rows: columns } = await getOwnerPool().query<{ t: string; c: string }>(
    `select c.relname as t, a.attname as c from pg_class c join pg_attribute a on a.attrelid = c.oid
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p') and a.attname in ('user_id','owner_user_id','userId') and not a.attisdropped and c.relname <> 'account_deletion'`);
  const found = await Promise.all(columns.map(async ({ t, c }) => {
    // Tabel better-auth (kolom "userId") hanya terbaca oleh pemilik skema.
    const isFound = c === "userId" ? (await getOwnerPool().query(`select 1 from "${t}" where "${c}" = $1`, [id])).rowCount : (await sql`select 1 from ${sql.table(t)} where ${sql.ref(c)} = ${id}`.execute(getSystemDb())).rows.length;
    return isFound ? [t] : [];
  }));
  return found.flat();
}

test("BR-ADM-03: malam berikutnya semua baris pengguna terhapus; yang tersisa hanya catatan permintaannya", async () => {
  await saveConsent(userId, "v1");
  await say("halo", 1);
  await withUser(userId, (trx) => trx.insertInto("activity").values({ user_id: userId, intervals_id: "a", start_at: NOW, date_local: "2026-12-20", type: "Ride", is_cycling: true }).execute());
  expect((await rowsOf(userId)).length).toBeGreaterThanOrEqual(4);
  await requestDeletion(userId, NOW);
  await runRetention({ now: NOW, generate: async () => { throw new AiUnavailableError(); } });
  expect(await rowsOf(userId)).toEqual([]);
  expect((await getOwnerPool().query('select 1 from "user" where id = $1', [userId])).rowCount).toBe(0);
  expect((await getSystemDb().selectFrom("account_deletion").selectAll().where("user_id", "=", userId).executeTakeFirst())?.completed_at).toEqual(NOW);
});

test("akun yang tidak minta dihapus tidak tersentuh", async () => {
  await say("masih di sini", 1);
  await runRetention({ now: NOW, generate: summarize() });
  expect(await messages()).toEqual(["masih di sini"]);
});

test("BR-ADM-04: obrolan lebih dari 12 bulan menjadi ingatan lalu dihapus; yang baru tetap", async () => {
  await say("Lutut kiri gampang nyeri kalau nanjak", 13);
  await say("Besok gowes jam berapa?", 11);
  const generate = summarize("Lutut kiri gampang nyeri saat menanjak.");
  await runRetention({ now: NOW, generate });
  expect(await messages()).toEqual(["Besok gowes jam berapa?"]);
  expect(await memories()).toContain("Lutut kiri gampang nyeri saat menanjak.");
  expect(await memories()).toContain("ringkasan");
});

test("AI mati → obrolan lama tidak dihapus dan dicoba lagi malam berikutnya", async () => {
  await say("penting", 14);
  await runRetention({ now: NOW, generate: async () => { throw new AiUnavailableError(); } });
  expect(await messages()).toEqual(["penting"]);
  await runRetention({ now: NOW, generate: summarize() });
  expect(await messages()).toEqual([]);
});

test("gejala darurat dan obrolan sebelum ingatan dihapus tidak dikirim ke AI, tetapi ikut dihapus", async () => {
  await say("dada sakit saat nanjak", 13, "bendera_merah");
  await say("suka rute datar", 13);
  const generate = summarize();
  await runRetention({ now: NOW, generate });
  expect(promptOf(generate)).toContain("suka rute datar");
  expect(promptOf(generate)).not.toContain("dada sakit");
  expect(await messages()).toEqual([]);
  expect(await loadMemories(userId)).toEqual({ memories: [] });
});
