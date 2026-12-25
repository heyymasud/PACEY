// ai.cost_report (arsitektur § 5): biaya AI bulan lalu dibanding anggaran, dikirim ke admin tanpa nama pengguna.
import { sql } from "kysely";
import type { PgBoss } from "pg-boss";
import { z } from "zod";
import { getConfig, getNumberConfig } from "../config";
import { getSystemDb } from "../db";
import { enqueueForUser, JOBS, SERVER_TZ } from "../jobs";
import { type AiCost, sumAiCost } from "../rules/ai-cost";

const pricesSchema = z.record(z.string(), z.object({ in: z.number().nonnegative(), out: z.number().nonnegative() }));
const toUsd = (value: number) => `$${value.toFixed(2).replace(".", ",")}`;

export function describeCost({ totalUsd, users, overBudget, uncounted }: AiCost, budgetUsd: number): string {
  const over = overBudget === 0 ? `Tidak ada yang di atas ${toUsd(budgetUsd)}.` : `${overBudget} pengguna di atas ${toUsd(budgetUsd)}.`;
  return [`Total ${toUsd(totalUsd)} dari ${users} pengguna.`, over, ...(uncounted.length > 0 ? [`Belum terhitung: ${uncounted.join(", ")}.`] : [])].join(" ");
}

export async function reportAiCost(boss: PgBoss, now = new Date()): Promise<void> {
  const db = getSystemDb();
  const prices = pricesSchema.parse(await getConfig("ai.price_per_mtok"));
  const budgetUsd = await getNumberConfig("ai.budget_usd_per_user_month");
  const monthStart = (offset: number) => sql<Date>`(date_trunc('month', ${now}::timestamptz at time zone ${SERVER_TZ}) + make_interval(months => ${offset}::int)) at time zone ${SERVER_TZ}`;
  const usage = await db.selectFrom("ai_call").select(["user_id as userId", "model", "input_tokens as inputTokens", "output_tokens as outputTokens"])
    .where((eb) => eb.or([eb("status", "<>", "error"), eb("input_tokens", "is not", null)])).where("created_at", ">=", monthStart(-1)).where("created_at", "<", monthStart(0)).execute();
  const lastMonth = new Date(now.getTime());
  lastMonth.setUTCDate(0); // job berjalan tanggal 1
  const month = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: SERVER_TZ }).format(lastMonth);
  const admins = await db.selectFrom("athlete").select("user_id").where("role", "=", "admin").where("status", "=", "aktif").execute();
  for (const { user_id } of admins) {
    await db.insertInto("notification").values({ user_id, kind: "biaya_ai", title: `Biaya AI ${month}`, body: describeCost(sumAiCost(usage, prices, budgetUsd), budgetUsd), url: "/admin" }).execute();
    await enqueueForUser(boss, JOBS.push, user_id, `biaya:${month}`);
  }
}
