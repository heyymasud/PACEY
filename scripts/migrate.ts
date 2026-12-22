// Migrasi database (arsitektur § 7): tabel better-auth → db/migrations/001+ → hak skema pg-boss. Kunci advisory agar sekali jalan.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { getMigrations } from "better-auth/db/migration";
import { auth } from "../server/auth";
import { closeDb, getOwnerPool, requireEnv } from "../server/db";
import { createBoss, createQueues } from "../server/jobs";
import { logger } from "../server/logger";

const LOCK_KEY = 815_001;
const DIR = join(import.meta.dirname, "..", "db", "migrations");

export async function migrate(): Promise<void> {
  const client = await getOwnerPool().connect();
  try {
    await client.query("select pg_advisory_lock($1)", [LOCK_KEY]);
    const { runMigrations } = await getMigrations(auth.options);
    await runMigrations();
    await client.query("create table if not exists schema_migration (name text primary key, applied_at timestamptz not null default now())");
    // Hak default (000_roles) memberi CRUD ke role aplikasi; riwayat migrasi hanya milik app_owner.
    await client.query("revoke all on schema_migration from app_rls, app_system");
    const done = new Set((await client.query<{ name: string }>("select name from schema_migration")).rows.map((r) => r.name));
    const files = (await readdir(DIR)).filter((f) => f.endsWith(".sql") && !f.startsWith("000_") && !f.startsWith("006_")).sort();
    for (const file of files.filter((f) => !done.has(f))) {
      await client.query("begin");
      try {
        await client.query(await readFile(join(DIR, file), "utf8"));
        await client.query("insert into schema_migration (name) values ($1)", [file]);
        await client.query("commit");
        logger.info({ file }, "migrasi diterapkan");
      } catch (error) {
        await client.query("rollback");
        throw error;
      }
    }
    const boss = createBoss(requireEnv("DATABASE_OWNER_URL"), { migrate: true });
    await boss.start();
    await createQueues(boss);
    await boss.stop({ graceful: false });
    const { rowCount } = await client.query("select 1 from pg_namespace where nspname = 'pgboss'");
    if (rowCount) {
      await client.query(`grant usage on schema pgboss to app_rls, app_system;
        grant select, insert, update, delete on all tables in schema pgboss to app_rls, app_system;
        alter default privileges for role app_owner in schema pgboss grant select, insert, update, delete on tables to app_rls, app_system;`);
    }
  } finally {
    await client.query("select pg_advisory_unlock($1)", [LOCK_KEY]);
    client.release();
  }
}

if (import.meta.url === `file:///${process.argv[1]?.replaceAll("\\", "/")}` || process.argv[1]?.endsWith("migrate.ts")) {
  migrate()
    .then(() => closeDb())
    .catch((error: unknown) => {
      logger.error({ err: error }, "migrasi gagal");
      process.exit(1);
    });
}
