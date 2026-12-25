// Riwayat chat untuk layar, paginasi mundur (arsitektur § 8.4).
import { sql, type Transaction } from "kysely";
import { withUser } from "../db";
import { dateText } from "../db/dates";
import type { DB } from "../db/types";
import type { Block } from "../rules/program";
import { parseCard } from "../session/cards";
import { oldestValidCard } from "../session/context";
import type { CardView } from "./proposals";
import { readQuota } from "./quota";

export const PAGE_SIZE = 30;

type Plan = { blocks: Block[]; zoneTarget: number | null };

/** Isi sesi yang diusulkan berubah, supaya kartunya bisa digambar; kosong bila sesinya sudah berubah. */
async function readPlans(trx: Transaction<DB>, cards: { id: string; kind: string; payload: unknown; status: string }[]): Promise<Map<string, Plan>> {
  const open = cards.filter(({ status }) => status === "pending").flatMap((card) => {
    const content = parseCard(card);
    return content?.kind === "geser" || content?.kind === "ganti" ? [{ id: card.id, sessionId: content.payload.sessionId, from: content.payload.from }] : [];
  });
  if (open.length === 0) return new Map();
  const sessions = await trx.selectFrom("session").select(["id", "kind", "duration_min", "blocks", "zone_target"]).where("id", "in", open.map(({ sessionId }) => sessionId)).execute();
  return new Map(open.flatMap(({ id, sessionId, from }) => {
    const session = sessions.find((row) => row.id === sessionId && row.kind === from.kind && row.duration_min === from.durationMin);
    return session ? [[id, { blocks: session.blocks as unknown as Block[], zoneTarget: session.zone_target }] as const] : [];
  }));
}

export async function loadMessages(userId: string, { before, now = new Date() }: { before?: string; now?: Date } = {}) {
  const oldest = await oldestValidCard(now);
  return withUser(userId, async (trx) => {
    const { locked_reason: locked } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
    const rows = await trx.selectFrom("chat_message as m").leftJoin("activity as a", "a.id", "m.context_activity_id").leftJoin("rating as r", (join) => join.onRef("r.target_id", "=", "m.id").on("r.target_type", "=", "chat_message"))
      .select(["m.id", "m.role", "m.kind", "m.content", "m.health", "m.created_at", "m.context_activity_id", dateText("a.date_local").as("ride_date"), "r.value", "r.reason", "r.note"])
      .$if(before !== undefined, (qb) => qb.where("m.id", "<", before ?? "0")).orderBy("m.id", "desc").limit(PAGE_SIZE + 1).execute();
    const page = rows.slice(0, PAGE_SIZE).reverse();
    const cards = page.length === 0 ? [] : await trx.selectFrom("action_card").select(["id", "kind", "payload", "chat_message_id", sql<string>`case when status = 'pending' and created_at < ${oldest} then 'expired' else status end`.as("status")]).where("chat_message_id", "in", page.map(({ id }) => id)).execute();
    const planned = await readPlans(trx, cards);
    return {
      locked, hasMore: rows.length > PAGE_SIZE, quota: await readQuota(trx, now),
      messages: page.map((row) => ({
        id: row.id, role: row.role, kind: row.kind, content: row.content, health: row.health, createdAt: row.created_at,
        ride: row.context_activity_id && row.ride_date ? { id: row.context_activity_id, date: row.ride_date } : null,
        cards: cards.filter((card) => card.chat_message_id === row.id).flatMap((card): (CardView & { plan?: Plan })[] => { const content = parseCard(card); return content ? [{ ...content, id: card.id, status: card.status, plan: planned.get(card.id) }] : []; }),
        rating: row.value ? { value: row.value, reason: row.reason, note: row.note } : null,
      })),
    };
  });
}
