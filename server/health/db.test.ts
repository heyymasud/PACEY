// Butuh DB termigrasi.
import { afterAll, beforeAll, expect, test } from "vitest";
import { closeDb, getOwnerPool } from "../db";
import { createBoss, TICK } from "../jobs";
import { checkHealth } from "./index";

beforeAll(async () => {
  // Antrean `tick` biasanya dibuat worker; di DB baru (CI) belum ada.
  const boss = createBoss(process.env.DATABASE_SYSTEM_URL ?? "");
  await boss.start();
  await boss.createQueue(TICK);
  await boss.stop({ graceful: false });
});

afterAll(() => closeDb());

test("tick terakhir > 10 menit → tidak sehat; tick baru → sehat", async () => {
  const far = Date.now() + 365 * 24 * 3600_000;
  expect((await checkHealth(far)).ok).toBe(false);
  const { rows } = await getOwnerPool().query<{ id: string }>(
    `insert into pgboss.job (name, data, state, completed_on) values ('tick', null, 'completed', now()) returning id`,
  );
  try {
    expect(await checkHealth()).toMatchObject({ ok: true, db: true });
  } finally {
    await getOwnerPool().query(`delete from pgboss.job where id = $1`, [rows[0]?.id]);
  }
});
