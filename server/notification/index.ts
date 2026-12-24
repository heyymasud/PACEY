// Kotak notifikasi (FR-NTF-02): semua kabar ada di sini walau push tidak sampai.
import type { Transaction } from "kysely";
import { z } from "zod";
import { withUser } from "../db";
import type { DB } from "../db/types";

const LIMIT = 30;

/** `url` diisi = hanya notifikasi yang membuka layar itu; kosong = semuanya. */
export const readSchema = z.object({ url: z.string().max(200).optional() });

async function countUnread(trx: Transaction<DB>): Promise<number> {
  const { count } = await trx.selectFrom("notification").select((eb) => eb.fn.countAll().as("count")).where("read_at", "is", null).executeTakeFirstOrThrow();
  return Number(count);
}

export async function loadNotifications(userId: string) {
  const rows = await withUser(userId, (trx) => trx.selectFrom("notification").select(["id", "kind", "title", "body", "url", "created_at", "read_at"]).orderBy("created_at", "desc").orderBy("id", "desc").limit(LIMIT).execute());
  return { items: rows.map(({ created_at, read_at, ...row }) => ({ ...row, createdAt: created_at.toISOString(), isNew: read_at === null })) };
}

export async function markRead(userId: string, url?: string): Promise<{ unread: number }> {
  return withUser(userId, async (trx) => {
    let query = trx.updateTable("notification").set({ read_at: new Date() }).where("read_at", "is", null);
    if (url !== undefined) query = query.where("url", "=", url);
    await query.execute();
    return { unread: await countUnread(trx) };
  });
}
