// Sesi terlewat dan ride bebas berat (BR-PRG-05, BR-PRG-06; arsitektur § 5, § 6.3).
import { t } from "../i18n";
import type { Transaction } from "kysely";
import { loadFreeRideRule, loadProgramConfig } from "../config/program";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { readEventRides } from "../event/read";
import { mondayOf } from "../program/week";
import { easeAfterHardRide, isHardFreeRide, type OpenDay, placeMissed } from "../rules/adjust";
import { type Block, estimateLoad, type SessionKind } from "../rules/program";
import type { PlacedSession } from "../rules/session-change";
import { nameDay, nameSession } from "../rules/session-names";
import { MISSED_CAUSE, readEasedOriginals, repeatSession, replaceSession, restoreOriginal } from "../session/apply";
import { applySafety } from "../safety";
import { readChosenRest } from "../session/context";
import { isHard } from "../rules/session-change";
import { ACTIVE_STATUSES, OPEN_STATUSES } from "../session/status";
import { addDays } from "../time";

/** Sesi berat berikutnya setelah ride berat dicari sejauh ini, juga melewati hari Minggu. */
const EASE_WITHIN_DAYS = 7;

export type Moved = { session: Pick<PlacedSession, "kind" | "durationMin">; from: string; to: string };

/** Hari tersisa minggu ini. Tidak dipakai: hari yang sudah ada ride-nya, istirahat hasil penggantian (keselamatan atau pilihan pengguna), dan hari ini bila ada peringatan. */
async function readOpenDays(trx: Transaction<DB>, today: string): Promise<OpenDay[]> {
  const sunday = addDays(mondayOf(today), 6);
  const schedule = await trx.selectFrom("schedule_day").select(["available", "max_minutes"]).orderBy("weekday").execute();
  const ridden = await trx.selectFrom("activity").select(dateText("date_local").as("date")).where("is_cycling", "=", true).where("date_local", ">=", asDate(today)).execute();
  const chosenRest = await readChosenRest(trx, today);
  const alert = await trx.selectFrom("safety_alert").select("id").where("date", "=", asDate(today)).limit(1).executeTakeFirst();
  const events = await readEventRides(trx, today, sunday);
  const isTaken = (date: string) => events.some((event) => event.date === date) || (alert !== undefined && date === today) || chosenRest.includes(date) || ridden.some((ride) => ride.date === date);
  return schedule.map(({ available, max_minutes }, i) => ({ date: addDays(mondayOf(today), i), maxMinutes: available ? max_minutes : 0 }))
    .filter(({ date }) => date >= today && date <= sunday && !isTaken(date));
}

/** Tandai sesi lewat yang tidak dijalani, lalu carikan hari baru untuk sesi berat minggu ini. Pemanggil memegang kunci baris atlet. */
export async function settleMissed(trx: Transaction<DB>, userId: string, today: string, now: Date): Promise<Moved[]> {
  const monday = mondayOf(today);
  const rows = await trx.updateTable("session as s").set({ status: "terlewat", updated_at: now }).where("s.status", "in", OPEN_STATUSES).where("s.date", "<", asDate(today)).where("s.category", "!=", "istirahat")
    // Ride-nya sudah masuk tetapi belum diproses: tunggu penilaiannya.
    .where((eb) => eb.not(eb.exists(eb.selectFrom("activity as a").select("a.id").whereRef("a.date_local", "=", "s.date").where("a.user_id", "=", userId).where("a.is_cycling", "=", true).where("a.processed_at", "is", null))))
    .returning(["s.id", dateText("s.date").as("date"), "s.kind", "s.duration_min", "s.zone_target", "s.blocks", "s.explanation"]).execute();
  const missed = rows.filter((row) => row.date >= monday).sort((a, b) => a.date.localeCompare(b.date));
  if (missed.length === 0) return [];

  const active = await trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "duration_min"]).where("status", "in", ACTIVE_STATUSES)
    .where("date", ">=", asDate(addDays(monday, -1))).where("date", "<=", asDate(addDays(monday, 7))).execute();
  const place = (row: { id: string; date: string; kind: string; duration_min: number }): PlacedSession => ({ id: row.id, date: row.date, kind: row.kind as SessionKind, durationMin: row.duration_min });
  const fixed = [...(await readEasedOriginals(trx, addDays(monday, -1), addDays(monday, 7))), ...(await readEventRides(trx, addDays(monday, -1), addDays(monday, 7)))];
  const moved: Moved[] = [];
  for (const { missedId, date } of placeMissed(missed.map(place), [...active.map(place), ...fixed], await readOpenDays(trx, today))) {
    const row = missed.find(({ id }) => id === missedId);
    if (!row) throw new Error("sesi terlewat tidak ditemukan");
    const session = { kind: row.kind as SessionKind, durationMin: row.duration_min };
    await trx.updateTable("session").set({ status: "diganti", updated_at: now }).where("status", "in", OPEN_STATUSES).where("date", "=", asDate(date)).where("category", "=", "istirahat").execute();
    await repeatSession(trx, missedId, date, { ...session, zoneTarget: row.zone_target, blocks: row.blocks as unknown as Block[], explanation: `${t("Pindahan dari {day} yang terlewat.", { day: nameDay(row.date) })} ${row.explanation}` }, { changedBy: "sistem", cause: MISSED_CAUSE, now });
    moved.push({ session, from: row.date, to: date });
  }
  return moved;
}

/** Ride bebas berat minggu ini → sesi berat berikutnya menjadi santai, sekali per ride. Pemanggil memegang kunci baris atlet. */
export async function easeNextHardSession(trx: Transaction<DB>, userId: string, activityId: string, today: string, now: Date): Promise<void> {
  const cause = `ride:${activityId}`;
  const ride = await trx.selectFrom("activity").select([dateText("date_local").as("date"), "session_id", "is_cycling", "load", "hr_quality", "hr_summary"]).where("id", "=", activityId).executeTakeFirst();
  if (!ride?.is_cycling || ride.session_id !== null || ride.date < mondayOf(today)) return;
  // Ride event sudah diperhitungkan saat minggunya disusun (BR-EVT-02).
  if ((await readEventRides(trx, ride.date, ride.date)).length > 0) return;
  if (await trx.selectFrom("session").select("id").where("cause", "=", cause).limit(1).executeTakeFirst()) return;

  const monday = mondayOf(ride.date);
  const hard = await trx.selectFrom("session").select(["duration_min", "zone_target", "blocks"]).where("category", "=", "berat")
    .where("status", "in", [...ACTIVE_STATUSES, "terlewat"]).where("date", ">=", asDate(monday)).where("date", "<=", asDate(addDays(monday, 6))).execute();
  const { loadPerHour } = await loadProgramConfig();
  // Sesi berat yang sedang diringankan karena keselamatan tetap bagian rencana minggu itu.
  const easedInWeek = (await readEasedOriginals(trx, monday, addDays(monday, 6))).filter(({ kind }) => isHard(kind)).map(({ id }) => id);
  if (easedInWeek.length > 0) hard.push(...(await trx.selectFrom("session").select(["duration_min", "zone_target", "blocks"]).where("id", "in", easedInWeek).execute()));
  const loads = hard.map((row) => estimateLoad({ durationMin: row.duration_min, zoneTarget: row.zone_target, blocks: row.blocks as unknown as Block[] }, loadPerHour));
  const zoneS = ride.hr_quality === "ok" ? ((ride.hr_summary as { zoneS?: number[] } | null)?.zoneS ?? []) : [];
  const zone3PlusMin = zoneS.slice(2).reduce((sum, seconds) => sum + seconds, 0) / 60;
  const until = addDays(ride.date, EASE_WITHIN_DAYS);
  const open = await trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "duration_min"]).where("category", "=", "berat").where("status", "in", OPEN_STATUSES)
    .where("date", ">", asDate(ride.date)).where("date", ">=", asDate(today)).where("date", "<=", asDate(until)).orderBy("date").limit(1).executeTakeFirst();
  // Sesi berat hari ini yang sudah diringankan karena keselamatan tetap "berikutnya": bila peringatannya diabaikan, aslinya kembali.
  const eased = ride.date < today ? (await readEasedOriginals(trx, today, today)).find(({ kind }) => isHard(kind)) : undefined;
  const next = eased ? { id: eased.id, date: eased.date, kind: eased.kind, duration_min: eased.durationMin } : open;
  if (!next || !isHardFreeRide({ load: ride.load === null ? null : Number(ride.load), zone3PlusMin }, loads, await loadFreeRideRule())) return;

  const from = { kind: next.kind as SessionKind, durationMin: next.duration_min };
  const to = easeAfterHardRide(from);
  if (eased) await restoreOriginal(trx, { id: eased.replacementId, replacesId: eased.id }, now);
  const id = await replaceSession(trx, next.id, to, { changedBy: "sistem", cause, now });
  // Hari ini sudah punya peringatan yang menjelaskan sesi ringannya, jadi tanpa pesan kedua.
  if (eased) {
    await applySafety(trx, userId, today, now);
    return;
  }
  await trx.insertInto("notification").values({ user_id: userId, kind: "program", title: t("Sesi {day} dibuat santai", { day: nameDay(next.date) }), body: t("Ride bebasmu berat, jadi {session} diganti {lighter}.", { session: nameSession(from), lighter: nameSession(to) }), url: `/sesi/${id}` }).execute();
}
