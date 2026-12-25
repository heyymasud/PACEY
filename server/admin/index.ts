// Daftar pengguna dan status akun untuk admin (FR-ADM-02/06, BR-ADM-02/05). Tidak ada kolom kesehatan di sini.
import { sql } from "kysely";
import { z } from "zod";
import { endSessions } from "../account";
import { getOwnerPool, withUser } from "../db";

export const statusSchema = z.object({ status: z.enum(["aktif", "nonaktif"]) });
export type AccountStatus = z.infer<typeof statusSchema>["status"];
type UserRow = { user_id: string; email: string; created_at: Date; status: string; role: string };

/** Hak admin diperiksa lagi di dalam fungsi SQL-nya. */
export async function listUsers(adminId: string) {
  const { rows } = await withUser(adminId, (trx) => sql<UserRow>`select * from admin_list_users()`.execute(trx));
  return rows.map((row) => ({ id: row.user_id, email: row.email, joinedAt: row.created_at, status: row.status, isAdmin: row.role === "admin" }));
}

/** false = tidak ada, admin, atau sedang dihapus. Setelah aktif lagi, riwayat diimpor ulang supaya jedanya tertutup. */
export async function setUserStatus(userId: string, status: AccountStatus): Promise<boolean> {
  const changed = await withUser(userId, async (trx) => {
    const row = await trx.updateTable("athlete").set({ status }).where("role", "<>", "admin").where("status", "in", ["aktif", "nonaktif"]).returning("user_id").executeTakeFirst();
    if (row && status === "aktif") await trx.updateTable("connection").set({ history_imported_at: null }).execute();
    return row !== undefined;
  });
  if (changed && status === "nonaktif") await endSessions(userId);
  return changed;
}

/** Tautan sekali pakai, hanya untuk admin (BR-ADM-01). */
export async function createInvite(adminId: string): Promise<string> {
  const { rows } = await getOwnerPool().query<{ code: string }>("insert into invite (created_by) values ($1) returning code", [adminId]);
  const code = rows[0]?.code;
  if (!code) throw new Error("undangan tidak tersimpan");
  return code;
}
