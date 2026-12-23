// 👍/👎 untuk ulasan ride dan jawaban coach (FR-QLT-01). target_id ulasan = id ride-nya.
import type { Transaction } from "kysely";
import { z } from "zod";
import { withUser } from "../db";
import type { DB } from "../db/types";
import { SessionNotFoundError } from "../session/errors";

export const RATING_REASONS = ["tidak_akurat", "tidak_relevan", "tidak_aman", "lainnya"] as const;
export const ratingSchema = z.object({
  targetType: z.enum(["insight", "chat_message"]),
  targetId: z.string().regex(/^\d{1,18}$/),
  value: z.enum(["up", "down"]),
  reason: z.enum(RATING_REASONS).nullable().default(null),
  note: z.string().trim().max(300, "Maksimal 300 huruf.").nullable().default(null).transform((note) => note || null),
}).refine(({ value, reason, note }) => value === "down" || (reason === null && note === null));

const findTarget = (trx: Transaction<DB>, type: "insight" | "chat_message", id: string) => type === "insight"
  ? trx.selectFrom("activity").select("id").where("id", "=", id).where("is_cycling", "=", true).executeTakeFirst()
  : trx.selectFrom("chat_message").select("id").where("id", "=", id).where("role", "=", "assistant").where("kind", "=", "biasa").executeTakeFirst();

/** Penilaian terakhir yang berlaku. */
export async function saveRating(userId: string, { targetType, targetId, value, reason, note }: z.infer<typeof ratingSchema>, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    if (!(await findTarget(trx, targetType, targetId))) throw new SessionNotFoundError();
    const values = { value, reason, note, created_at: now };
    await trx.insertInto("rating").values({ user_id: userId, target_type: targetType, target_id: targetId, ...values }).onConflict((oc) => oc.columns(["user_id", "target_type", "target_id"]).doUpdateSet(values)).execute();
  });
}

export async function readRating(trx: Transaction<DB>, targetType: "insight" | "chat_message", targetId: string) {
  return (await trx.selectFrom("rating").select(["value", "reason", "note"]).where("target_type", "=", targetType).where("target_id", "=", targetId).executeTakeFirst()) ?? null;
}
