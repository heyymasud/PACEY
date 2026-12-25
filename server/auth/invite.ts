// Menerima undangan (FR-ADM-01, EC-ADM-01/02): akun, kata sandi, dan baris atlet dibuat dalam satu transaksi app_owner.
import pg from "pg";
import { z } from "zod";
import { getOwnerPool } from "../db";
import { auth } from "./index";

/** Keputusan pemilik 2026-12-25 (BR-ADM-06). */
const INVITE_DAYS = 7;
const UNIQUE_VIOLATION = "23505";
const OPEN = `used_at is null and created_at > now() - interval '${INVITE_DAYS} days'`;

export const inviteCodeSchema = z.string().regex(/^[0-9a-f]{32}$/);
export const acceptSchema = z.object({ email: z.email("Isi email yang benar.").max(254).toLowerCase(), password: z.string().min(8, "Minimal 8 huruf.").max(128, "Maksimal 128 huruf.") });

/** Sudah dipakai, lewat 7 hari, atau tidak ada; sebabnya sengaja tidak dibedakan. */
export class InviteClosedError extends Error {}
export class EmailTakenError extends Error {}

export async function isInviteOpen(code: string): Promise<boolean> {
  return (await getOwnerPool().query(`select 1 from invite where code = $1 and ${OPEN}`, [code])).rowCount === 1;
}

export async function acceptInvite(code: string, { email, password }: z.infer<typeof acceptSchema>): Promise<string> {
  const ctx = await auth.$context;
  const client = await getOwnerPool().connect();
  try {
    await client.query("begin");
    if ((await client.query(`select 1 from invite where code = $1 and ${OPEN} for update`, [code])).rowCount !== 1) throw new InviteClosedError();
    const newId = (model: string) => ctx.generateId({ model }) || crypto.randomUUID();
    const userId = newId("user");
    await client.query(`insert into "user" (id, name, email, "emailVerified") values ($1, '', $2, false)`, [userId, email]);
    await client.query(`insert into account (id, "accountId", "providerId", "userId", password, "updatedAt") values ($1, $2, 'credential', $2, $3, now())`, [newId("account"), userId, await ctx.password.hash(password)]);
    await client.query("select set_config('app.user_id', $1, true)", [userId]); // RLS athlete berlaku juga untuk app_owner
    await client.query("insert into athlete (user_id) values ($1)", [userId]);
    await client.query("update invite set used_by = $2, used_at = now() where code = $1", [code, userId]);
    await client.query("commit");
    return userId;
  } catch (error) {
    await client.query("rollback");
    if (error instanceof pg.DatabaseError && error.constraint === "user_email_key" && error.code === UNIQUE_VIOLATION) throw new EmailTakenError();
    throw error;
  } finally {
    client.release();
  }
}
