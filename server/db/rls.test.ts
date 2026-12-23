// Uji isolasi RLS (NFR-SEC-02, BR-ADM-02). Butuh: docker compose up -d db && npm run db:migrate
import { randomUUID } from "node:crypto";
import { sql } from "kysely";
import pg from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";
import { closeDb, getOwnerPool, withUser } from "./index";

const userA = `rls-a-${randomUUID()}`;
const userB = `rls-b-${randomUUID()}`;

beforeAll(async () => {
  for (const id of [userA, userB]) {
    await getOwnerPool().query(
      `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ($1, $1, $1 || '@uji.local', false, now(), now())`,
      [id],
    );
    await withUser(id, (trx) => trx.insertInto("athlete").values({ user_id: id }).execute());
  }
});

afterAll(async () => {
  await getOwnerPool().query(`delete from "user" where id = any($1)`, [[userA, userB]]);
  await closeDb();
});

test("pengguna hanya melihat barisnya sendiri", async () => {
  const rows = await withUser(userB, (trx) => trx.selectFrom("athlete").select("user_id").execute());
  expect(rows.map((r) => r.user_id)).toEqual([userB]);
});

test("tanpa app.user_id → 0 baris", async () => {
  const client = new pg.Client({ connectionString: process.env.DATABASE_RLS_URL });
  await client.connect();
  const { rowCount } = await client.query("select * from athlete");
  await client.end();
  expect(rowCount).toBe(0);
});

test("menulis baris pengguna lain ditolak", async () => {
  await expect(
    withUser(userA, (trx) => trx.insertInto("profile").values({ user_id: userB }).execute()),
  ).rejects.toThrow(/row-level security/);
});

test("setiap tabel milik pengguna memakai RLS + force dan punya policy", async () => {
  const { rows } = await getOwnerPool().query<{ relname: string; ok: boolean }>(
    `select distinct c.relname, c.relrowsecurity and c.relforcerowsecurity and exists (select 1 from pg_policy p where p.polrelid = c.oid) as ok
     from pg_class c join pg_attribute a on a.attrelid = c.oid
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and a.attname in ('user_id', 'owner_user_id') and not a.attisdropped`,
  );
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.filter((r) => !r.ok).map((r) => r.relname)).toEqual([]);
});

test("foreign key tidak bisa menunjuk baris pengguna lain", async () => {
  const activity = (id: string) =>
    withUser(id, (trx) =>
      trx.insertInto("activity").values({ user_id: id, intervals_id: id, start_at: new Date(), date_local: "2026-12-22", type: "Ride", is_cycling: true }).returning("id").executeTakeFirstOrThrow(),
    );
  const insight = (activityId: string) =>
    withUser(userA, (trx) => trx.insertInto("insight").values({ user_id: userA, activity_id: activityId, sections: "{}", status: "pending" }).execute());
  const [own, other] = [await activity(userA), await activity(userB)];
  await expect(insight(other.id)).rejects.toThrow(/foreign key/);
  await insight(own.id);
});

test("stok fueling hanya menerima item yang terlihat pengguna", async () => {
  const item = await withUser(userB, (trx) =>
    trx.insertInto("fuel_item").values({ owner_user_id: userB, name: "uji", kind: "gel_bar", carb_g_per_portion: 20, portion_desc: "1", source: "pengguna" }).returning("id").executeTakeFirstOrThrow(),
  );
  const stock = (id: string) => withUser(id, (trx) => trx.insertInto("fuel_stock").values({ user_id: id, fuel_item_id: item.id }).execute());
  await expect(stock(userA)).rejects.toThrow(/row-level security/);
  await stock(userB);
});

test("semua FK antar tabel milik pengguna menyertakan user_id", async () => {
  const { rows } = await getOwnerPool().query<{ conname: string }>(
    `select conname from pg_constraint k
     where contype = 'f' and connamespace = 'public'::regnamespace and cardinality(conkey) = 1
       and exists (select 1 from pg_attribute where attrelid = k.conrelid and attname = 'user_id')
       and exists (select 1 from pg_attribute where attrelid = k.confrelid and attname = 'user_id')`,
  );
  expect(rows.map((r) => r.conname)).toEqual([]);
});

test("role aplikasi tidak bisa mengubah riwayat migrasi", async () => {
  await expect(withUser(userA, (trx) => sql`delete from schema_migration`.execute(trx))).rejects.toThrow(/permission denied/);
});

test("app_rls tidak bisa membaca tabel better-auth", async () => {
  await expect(withUser(userA, (trx) => sql`select * from "user"`.execute(trx))).rejects.toThrow(/permission denied/);
});
