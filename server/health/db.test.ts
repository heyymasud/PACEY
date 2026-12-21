// Butuh DB termigrasi.
import { afterAll, expect, test } from "vitest";
import { closeDb, getOwnerPool } from "../db";
import { checkHealth } from "./index";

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
