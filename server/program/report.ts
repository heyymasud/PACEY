// Laporan mingguan (UF-05, BR-NTF-01): disimpan bersama program minggu berikutnya.
import { t } from "../i18n";
import type { Transaction } from "kysely";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { ACTIVE_STATUSES } from "../session/status";
import { addDays } from "../time";

export type WeeklyReportContent = { plannedSessions: number; plannedMin: number; rides: number; minutes: number; review: string; nextWeek: string; /** Peringatan keselamatan yang diabaikan minggu itu (EC-SAF-01); tidak ada di laporan sebelum Sprint 6. */ overrides?: number };

/** `weekStart` = Senin minggu yang dilaporkan. Sekali per minggu, dengan satu notifikasi di dalam app. */
export async function saveWeeklyReport(trx: Transaction<DB>, userId: string, weekStart: string, content: WeeklyReportContent, source: "ai" | "fallback"): Promise<void> {
  const { count } = await trx.selectFrom("safety_alert").select((eb) => eb.fn.countAll<string>().as("count")).where("overridden", "=", true).where("date", ">=", asDate(weekStart)).where("date", "<", asDate(addDays(weekStart, 7))).executeTakeFirstOrThrow();
  const saved = await trx.insertInto("weekly_report").values({ user_id: userId, week_start: weekStart, content: JSON.stringify({ ...content, overrides: Number(count) }), source })
    .onConflict((oc) => oc.columns(["user_id", "week_start"]).doNothing()).returning("id").executeTakeFirst();
  if (!saved) return;
  await trx.insertInto("notification").values({ user_id: userId, kind: "laporan_mingguan", title: t("Program barumu siap"), body: t("Lihat laporan minggu lalu dan rencana minggu depan."), url: `/laporan/${weekStart}` }).execute();
}

export async function loadWeeklyReport(userId: string, weekStart: string) {
  return withUser(userId, async (trx) => {
    const row = await trx.selectFrom("weekly_report").select([dateText("week_start").as("weekStart"), "content", "source"]).where("week_start", "=", asDate(weekStart)).executeTakeFirst();
    if (!row) return null;
    const days = await trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "status"]).where("status", "in", [...ACTIVE_STATUSES, "terlewat"])
      .where("date", ">=", asDate(weekStart)).where("date", "<=", asDate(addDays(weekStart, 6))).orderBy("date").orderBy("id").execute();
    return { ...row, days };
  });
}
