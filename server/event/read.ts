// Pembacaan event yang dipakai program, sesi, dan pekerjaan harian. Status `selesai` hanya merapikan indeks event utama; yang menentukan selalu tanggalnya.
import type { Transaction } from "kysely";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import type { EventKind } from "../rules/event";
import type { PlacedSession } from "../rules/session-change";
import { type EventRoute, routeSchema } from "./schema";

export const CANCELLED = "batal";

export type EventRow = { id: string; name: string; date: string; kind: EventKind; distanceKm: number; elevationM: number | null; waterStationsKm: number[]; route: EventRoute | null; isMain: boolean; safeFinish: boolean };

export const selectEvents = (trx: Transaction<DB>) => trx.selectFrom("event").where("status", "!=", CANCELLED)
  .select(["id", "name", dateText("date").as("date"), "kind", "distance_km", "elevation_m", "water_stations_km", "route", "is_main", "safe_finish"]).orderBy("date").orderBy("id");

type Selected = Awaited<ReturnType<ReturnType<typeof selectEvents>["execute"]>>[number];
export const toEvent = (row: Selected): EventRow => ({
  id: row.id, name: row.name, date: row.date, kind: row.kind as EventKind, distanceKm: Number(row.distance_km), elevationM: row.elevation_m === null ? null : Number(row.elevation_m),
  waterStationsKm: row.water_stations_km.map(Number), route: row.route === null ? null : routeSchema.parse(row.route), isMain: row.is_main, safeFinish: row.safe_finish,
});

export const readEventsBetween = async (trx: Transaction<DB>, from: string, until: string): Promise<EventRow[]> =>
  (await selectEvents(trx).where("date", ">=", asDate(from)).where("date", "<=", asDate(until)).execute()).map(toEvent);

/** Event utama terdekat sejak `from`. */
export async function readMainEventFrom(trx: Transaction<DB>, from: string): Promise<EventRow | null> {
  const row = await selectEvents(trx).where("is_main", "=", true).where("date", ">=", asDate(from)).limit(1).executeTakeFirst();
  return row ? toEvent(row) : null;
}

/** Event sebagai ride berat yang menempati harinya (BR-EVT-02), untuk pemeriksaan susunan sesi. */
export async function readEventRides(trx: Transaction<DB>, from: string, until: string): Promise<(PlacedSession & { replacementId: null })[]> {
  return (await readEventsBetween(trx, from, until)).map(({ id, date }) => ({ id: `event:${id}`, date, kind: "interval", durationMin: 0, replacementId: null }));
}
