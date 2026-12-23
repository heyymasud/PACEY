// Ringkasan metrik sukses untuk pengguna sendiri (FR-QLT-02, G1–G4).
import { sql } from "kysely";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import { MISSED_CAUSE } from "../session/apply";
import { addDays } from "../time";

const percent = (part: number, whole: number) => (whole === 0 ? null : Math.round((part / whole) * 100));
const round1 = (value: number) => Math.round(value * 10) / 10;

/** Kenaikan Kebugaran terbesar dalam 7 hari mana pun. */
export function findMaxRamp(days: { date: string; ctl: number }[]): number | null {
  const byDate = new Map(days.map(({ date, ctl }) => [date, ctl]));
  const ramps = days.flatMap(({ date, ctl }) => { const before = byDate.get(addDays(date, -7)); return before === undefined ? [] : [ctl - before]; });
  return ramps.length === 0 ? null : round1(Math.max(...ramps));
}

/** Sejak program pertama; null = belum ada program. */
export async function loadMetrics(userId: string, now = new Date()) {
  const rampLimit = await getNumberConfig("prg.ramp_ctl_max_per_week");
  return withUser(userId, async (trx) => {
    const { date: today } = await readLocalClock(trx, now);
    const first = await trx.selectFrom("session").select(sql<string | null>`min(date)::text`.as("date")).executeTakeFirst();
    const since = first?.date ?? null;
    const sessions = await trx.selectFrom("session as s").leftJoin("session_assessment as a", "a.session_id", "s.id").select(["s.status", "a.label"]).where("s.category", "!=", "istirahat")
      .where((eb) => eb.or([eb("s.status", "=", "selesai"), eb.and([eb("s.status", "=", "terlewat"), eb.not(eb.exists(eb.selectFrom("session as m").select("m.id").whereRef("m.replaces_session_id", "=", "s.id").where("m.cause", "=", MISSED_CAUSE)))])]))
      .where("s.date", "<=", asDate(today)).execute();
    const followed = sessions.filter(({ label }) => label === "sesuai" || label === "sebagian").length;
    const ratings = await trx.selectFrom("rating").select(["value", "reason"]).execute();
    const helpful = ratings.filter(({ value }) => value === "up").length;
    const fitness = since === null ? [] : (await trx.selectFrom("wellness").select([dateText("date").as("date"), "ctl"]).where("ctl", "is not", null).where("date", ">=", asDate(since)).where("date", "<=", asDate(today)).orderBy("date").execute()).map(({ date, ctl }) => ({ date, ctl: Number(ctl) }));
    const [start, end] = [fitness[0], fitness.at(-1)];
    return {
      since,
      compliance: { percent: percent(followed, sessions.length), followed, total: sessions.length },
      helpful: { percent: percent(helpful, ratings.length), up: helpful, total: ratings.length },
      fitness: start && end ? { start: Math.round(start.ctl), now: Math.round(end.ctl), days: fitness.length, maxRamp: findMaxRamp(fitness), rampLimit } : null,
      unsafe: ratings.filter(({ reason }) => reason === "tidak_aman").length,
    };
  });
}
