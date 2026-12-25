// Ingatan coach: disimpan otomatis dari chat, bisa dilihat, dikoreksi, dan dihapus (FR-CHT-04/05, BR-CHT-05).
import { t } from "../i18n";
import { sql, type Transaction } from "kysely";
import { z } from "zod";
import { lockAthlete, withUser } from "../db";
import type { DB } from "../db/types";
import { detectRedFlag } from "../rules/red-flag";
import { loadRedFlagTerms } from "../safety/red-flag";
import { SessionNotFoundError, SessionStateError } from "../session/errors";

export const MEMORY_CATEGORIES = ["cedera", "preferensi", "jadwal", "event", "sepeda_perangkat", "ringkasan"] as const;
export type MemoryCategory = (typeof MEMORY_CATEGORIES)[number];
export const memoryContentSchema = z.string().trim().min(1, "Isi ingatannya.").max(200, "Maksimal 200 huruf.");
export const memorySchema = z.object({ content: memoryContentSchema });

export const readMemories = (trx: Transaction<DB>) =>
  trx.selectFrom("memory_active").select(["id", "category", "content", "updated_at"]).orderBy("category").orderBy("updated_at", "desc").execute();

export async function loadMemories(userId: string) {
  const rows = await withUser(userId, readMemories);
  return { memories: rows.map(({ id, category, content, updated_at }) => ({ id, category, content, updatedAt: updated_at })) };
}

/**
 * Obrolan sampai saat ini tidak lagi dikirim ke AI: isinya bisa memuat ingatan yang dihapus atau dikoreksi (keputusan pemilik 2026-12-23).
 * null = belum ada yang dihapus atau dikoreksi.
 */
export async function readForgetCutoff(trx: Transaction<DB>): Promise<Date | null> {
  const row = await trx.selectFrom("memory").select(sql<Date | null>`max(greatest(deleted_at, case when updated_at > created_at then updated_at end))`.as("at")).executeTakeFirst();
  return row?.at ?? null;
}

/** true = baru disimpan. `since` = saat pesannya dikirim: ingatan yang dihapus sesudahnya tidak dihidupkan lagi oleh jawaban yang terlambat. */
export async function saveMemory(trx: Transaction<DB>, userId: string, { category, content }: { category: MemoryCategory; content: string }, since: Date, now = new Date()): Promise<boolean> {
  await lockAthlete(trx);
  const cutoff = await readForgetCutoff(trx);
  if (cutoff && cutoff >= since) return false;
  const known = await trx.selectFrom("memory_active").select("id").where(sql`lower(content)`, "=", content.toLowerCase()).executeTakeFirst();
  if (known) return false;
  await trx.insertInto("memory").values({ user_id: userId, category, content, source: "chat", created_at: now, updated_at: now }).execute();
  return true;
}

async function changeMemory(userId: string, id: string, values: { content: string; updated_at: Date } | { deleted_at: Date }): Promise<void> {
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const changed = await trx.updateTable("memory").set(values).where("id", "=", id).where("deleted_at", "is", null).returning("id").executeTakeFirst();
    if (!changed) throw new SessionNotFoundError();
  });
}

/** Gejala darurat tidak disimpan sebagai ingatan, karena ingatan dikirim ke AI (BR-SAF-03). Tidak mengunci program: isinya bisa kejadian lama. */
export async function correctMemory(userId: string, id: string, content: string, now = new Date()): Promise<void> {
  if (detectRedFlag(content, await loadRedFlagTerms()) !== null) {
    throw new SessionStateError(t("Ini terdengar seperti gejala darurat, jadi tidak disimpan. Kalau kamu merasakannya, berhenti gowes dan telepon 112 atau 119, lalu buka Coach dan pilih Lapor gejala darurat."));
  }
  await changeMemory(userId, id, { content, updated_at: now });
}

export const deleteMemory = (userId: string, id: string, now = new Date()) => changeMemory(userId, id, { deleted_at: now });
