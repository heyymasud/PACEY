// Tambah, ubah, dan batalkan event (FR-EVT-01, FR-EVT-03, BR-EVT-01, BR-EVT-04). Program disusun ulang hanya bila minggunya tersentuh.
import type { Transaction } from "kysely";
import { loadEventConfig } from "../config/event";
import { lockAthlete, withUser } from "../db";
import { asDate } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { t } from "../i18n";
import { targetWeekStart } from "../program/week";
import { affectedDays, taperDaysFor } from "../rules/event";
import { readRoute, type RouteSummary } from "../rules/gpx";
import { SessionNotFoundError, SessionStateError } from "../session/errors";
import { addDays } from "../time";
import { MAX_UPLOAD_BYTES, UploadFileError } from "../upload";
import { readCtl } from "./fitness";
import { CANCELLED, type EventRow, selectEvents, toEvent } from "./read";
import type { EventInput } from "./schema";

const MAX_DAYS_AHEAD = 730;

/** `replan` = minggu yang sedang berjalan berubah, jadi pemanggil mengantrekan penyusunan ulang. */
export type EventChange = { id: string; replan: boolean };
type Placed = Pick<EventRow, "date" | "isMain">;

/** Taper, hari ringan, atau minggu pemulihan event itu menyentuh sisa minggu yang programnya sedang berlaku. */
async function touchesPlan(trx: Transaction<DB>, events: Placed[], now: Date): Promise<boolean> {
  if (events.length === 0) return false;
  const clock = await readLocalClock(trx, now);
  const weekStart = targetWeekStart(clock);
  const from = clock.date > weekStart ? clock.date : weekStart;
  const until = addDays(weekStart, 6);
  const { taperDaysByCtl, miniTaper } = await loadEventConfig();
  const taperDays = taperDaysFor(await readCtl(trx, clock.date), taperDaysByCtl);
  return events.some(({ date, isMain }) => {
    const affected = affectedDays(isMain, taperDays, miniTaper.days);
    return addDays(date, affected.from) <= until && addDays(date, affected.until) >= from;
  });
}

async function readEditable(trx: Transaction<DB>, id: string, today: string): Promise<EventRow> {
  const row = await selectEvents(trx).where("id", "=", id).executeTakeFirst();
  if (!row) throw new SessionNotFoundError();
  if (row.date < today) throw new SessionStateError(t("Event ini sudah lewat, jadi tidak bisa diubah."));
  return toEvent(row);
}

function assertDate(date: string, today: string): void {
  if (date < today) throw new SessionStateError(t("Tanggal event sudah lewat. Pilih hari ini atau sesudahnya."));
  if (date > addDays(today, MAX_DAYS_AHEAD)) throw new SessionStateError(t("Tanggalnya terlalu jauh. Pilih paling lama dua tahun lagi."));
}

/** BR-EVT-01: event utama yang baru menggantikan yang lama, yang lama menjadi event latihan. */
async function demoteOthers(trx: Transaction<DB>, today: string, keepId: string | null): Promise<Placed[]> {
  await trx.updateTable("event").set({ status: "selesai" }).where("status", "=", "aktif").where("date", "<", asDate(today)).execute();
  const main = await selectEvents(trx).where("status", "=", "aktif").where("is_main", "=", true).$if(keepId !== null, (qb) => qb.where("id", "!=", keepId)).execute();
  if (main.length > 0) await trx.updateTable("event").set({ is_main: false }).where("id", "in", main.map(({ id }) => id)).execute();
  return main.map((row) => ({ date: row.date, isMain: true }));
}

const toValues = ({ name, date, kind, distanceKm, elevationM, waterStationsKm, route, isMain }: EventInput) =>
  ({ name, date, kind, distance_km: distanceKm, elevation_m: elevationM, water_stations_km: waterStationsKm, route: route && JSON.stringify(route), is_main: isMain });

/** Pemanggil sudah di dalam transaksi pengguna. */
export async function insertEvent(trx: Transaction<DB>, userId: string, input: EventInput, now: Date): Promise<EventChange> {
  await lockAthlete(trx);
  const { date: today } = await readLocalClock(trx, now);
  assertDate(input.date, today);
  const demoted = input.isMain ? await demoteOthers(trx, today, null) : [];
  const { id } = await trx.insertInto("event").values({ user_id: userId, ...toValues(input), created_at: now }).returning("id").executeTakeFirstOrThrow();
  return { id, replan: await touchesPlan(trx, [input, ...demoted], now) };
}

export const createEvent = (userId: string, input: EventInput, now = new Date()): Promise<EventChange> => withUser(userId, (trx) => insertEvent(trx, userId, input, now));

export const updateEvent = (userId: string, id: string, input: EventInput, now = new Date()): Promise<EventChange> => withUser(userId, async (trx) => {
  await lockAthlete(trx);
  const { date: today } = await readLocalClock(trx, now);
  const before = await readEditable(trx, id, today);
  assertDate(input.date, today);
  const demoted = input.isMain ? await demoteOthers(trx, today, id) : [];
  // Target baru dinilai dari awal, jadi pilihan "finish dengan aman" yang lama tidak terbawa.
  const isSameTarget = before.date === input.date && before.distanceKm === input.distanceKm && before.elevationM === input.elevationM && before.kind === input.kind;
  await trx.updateTable("event").set({ ...toValues(input), ...(isSameTarget ? {} : { safe_finish: false }) }).where("id", "=", id).execute();
  const changed = isSameTarget && before.isMain === input.isMain ? [] : [before, input, ...demoted];
  return { id, replan: await touchesPlan(trx, changed, now) };
});

/** Opsi ketiga BR-EVT-04. Batas kenaikan beban tidak berubah, hanya pacing hari H-nya. */
export const setSafeFinish = (userId: string, id: string, safeFinish: boolean, now = new Date()): Promise<void> => withUser(userId, async (trx) => {
  await readEditable(trx, id, (await readLocalClock(trx, now)).date);
  await trx.updateTable("event").set({ safe_finish: safeFinish }).where("id", "=", id).execute();
});

export const cancelEvent = (userId: string, id: string, now = new Date()): Promise<EventChange> => withUser(userId, async (trx) => {
  await lockAthlete(trx);
  const event = await readEditable(trx, id, (await readLocalClock(trx, now)).date);
  await trx.updateTable("event").set({ status: CANCELLED }).where("id", "=", id).execute();
  return { id, replan: await touchesPlan(trx, [event], now) };
});

/** Isi filenya hanya dihitung, tidak disimpan. */
export function readRouteFile(bytes: Buffer): RouteSummary {
  if (bytes.length === 0) throw new UploadFileError(t("File ini kosong. Pilih file lain."));
  if (bytes.length > MAX_UPLOAD_BYTES) throw new UploadFileError(t("File ini lebih dari 25 MB. Pilih file rute saja."));
  const route = readRoute(bytes.toString("utf8"));
  if (!route) throw new UploadFileError(t("Rute di file ini tidak terbaca. Pilih file GPX lain, atau isi jaraknya sendiri."));
  return route;
}
