import { Kysely, PostgresDialect, sql, type Transaction } from "kysely";
import pg from "pg";
import { logger } from "../logger";
import type { DB } from "./types";

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Env ${name} belum diisi`);
  return value;
}

function createPool(urlEnv: string): pg.Pool {
  const pool = new pg.Pool({ connectionString: requireEnv(urlEnv), max: 5 });
  // Tanpa listener, koneksi idle yang putus (mis. DB restart) menjadi uncaught exception dan mematikan proses.
  pool.on("error", (err) => logger.error({ err, urlEnv }, "koneksi DB idle putus"));
  return pool;
}

function createDb(urlEnv: string): Kysely<DB> {
  return new Kysely<DB>({ dialect: new PostgresDialect({ pool: createPool(urlEnv) }) });
}

let rlsDb: Kysely<DB> | undefined;
let systemDb: Kysely<DB> | undefined;
let ownerPool: pg.Pool | undefined;

/** Pool app_rls (tunduk RLS). Data pengguna hanya lewat withUser(); langsung hanya untuk tabel tanpa RLS (config_value, wilayah). */
export function getRlsDb(): Kysely<DB> {
  rlsDb ??= createDb("DATABASE_RLS_URL");
  return rlsDb;
}

/** Pool app_system (BYPASSRLS) — hanya untuk job worker lintas pengguna (arsitektur § 7). */
export function getSystemDb(): Kysely<DB> {
  systemDb ??= createDb("DATABASE_SYSTEM_URL");
  return systemDb;
}

/** Pool app_owner — hanya untuk better-auth. */
export function getOwnerPool(): pg.Pool {
  ownerPool ??= createPool("DATABASE_OWNER_URL");
  return ownerPool;
}

/** Jalankan fn dalam transaksi dengan app.user_id terpasang, sehingga RLS membatasi ke baris pengguna itu. */
export function withUser<T>(userId: string, fn: (trx: Transaction<DB>) => Promise<T>): Promise<T> {
  return getRlsDb().transaction().execute(async (trx) => {
    await sql`select set_config('app.user_id', ${userId}, true)`.execute(trx);
    return fn(trx);
  });
}

export async function closeDb(): Promise<void> {
  await Promise.all([rlsDb?.destroy(), systemDb?.destroy(), ownerPool?.end()]);
  rlsDb = systemDb = ownerPool = undefined;
}
