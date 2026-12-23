// Laporan mingguan (UF-05, BR-NTF-01): disimpan bersama program minggu berikutnya.
import type { Transaction } from "kysely";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";

export type WeeklyReportContent = { plannedSessions: number; plannedMin: number; rides: number; minutes: number; review: string; nextWeek: string };

/** `weekStart` = Senin minggu yang dilaporkan. Sekali per minggu, dengan satu notifikasi di dalam app. */
export async function saveWeeklyReport(trx: Transaction<DB>, userId: string, weekStart: string, content: WeeklyReportContent, source: "ai" | "fallback"): Promise<void> {
  const saved = await trx.insertInto("weekly_report").values({ user_id: userId, week_start: weekStart, content: JSON.stringify(content), source })
    .onConflict((oc) => oc.columns(["user_id", "week_start"]).doNothing()).returning("id").executeTakeFirst();
  if (!saved) return;
  await trx.insertInto("notification").values({ user_id: userId, kind: "laporan_mingguan", title: "Program barumu siap", body: "Lihat laporan minggu lalu dan rencana minggu depan.", url: `/laporan/${weekStart}` }).execute();
}

export async function loadWeeklyReport(userId: string, weekStart: string) {
  const row = await withUser(userId, (trx) => trx.selectFrom("weekly_report").select([dateText("week_start").as("weekStart"), "content", "source"]).where("week_start", "=", asDate(weekStart)).executeTakeFirst());
  return row ?? null;
}
