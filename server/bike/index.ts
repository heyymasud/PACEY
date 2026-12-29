// Sepeda pengguna dan sepeda mana yang dipakai di satu ride (tahap 2, brief insight-alasan.md).
import type { Transaction } from "kysely";
import { z } from "zod";
import { withUser } from "../db";
import type { DB } from "../db/types";
import { t } from "../i18n";
import { type Bike, BIKE_KINDS, pickBike } from "../rules/bike";

export const MAX_BIKES = 10;
export class BikeNotFoundError extends Error {}
export class TooManyBikesError extends Error {}

export const bikeSchema = z.object({
  name: z.string().trim().min(1, { error: () => t("Isi nama sepedanya.") }).max(40, { error: () => t("Maksimal 40 huruf.") }),
  kind: z.enum(BIKE_KINDS, { error: () => t("Pilih jenis sepedanya.") }),
  /** Boleh kosong: tidak semua orang tahu bobot sepedanya. */
  weightKg: z.number({ error: () => t("Isi bobot dalam angka, misalnya 12,5.") }).min(4, { error: () => t("Isi antara 4 dan 60 kg.") }).max(60, { error: () => t("Isi antara 4 dan 60 kg.") }).nullable(),
});
export type BikeInput = z.infer<typeof bikeSchema>;

export async function readBikes(trx: Transaction<DB>): Promise<Bike[]> {
  const rows = await trx.selectFrom("bike").select(["id", "name", "kind", "weight_kg"]).orderBy("id").execute();
  return rows.map((row) => ({ id: row.id, name: row.name, kind: row.kind as Bike["kind"], weightKg: row.weight_kg === null ? null : Number(row.weight_kg) }));
}
export const listBikes = (userId: string) => withUser(userId, readBikes);

const toRow = ({ name, kind, weightKg }: BikeInput) => ({ name, kind, weight_kg: weightKg === null ? null : Math.round(weightKg * 10) / 10 });

export async function addBike(userId: string, input: BikeInput): Promise<Bike[]> {
  return withUser(userId, async (trx) => {
    if ((await readBikes(trx)).length >= MAX_BIKES) throw new TooManyBikesError(t("Maksimal {max} sepeda. Hapus satu dulu.", { max: MAX_BIKES }));
    await trx.insertInto("bike").values({ user_id: userId, ...toRow(input) }).execute();
    return readBikes(trx);
  });
}

export async function updateBike(userId: string, id: string, input: BikeInput): Promise<Bike[]> {
  return withUser(userId, async (trx) => {
    const { numUpdatedRows } = await trx.updateTable("bike").set(toRow(input)).where("id", "=", id).executeTakeFirst();
    if (Number(numUpdatedRows) === 0) throw new BikeNotFoundError();
    return readBikes(trx);
  });
}

/** Ride yang memakainya kembali ke pilihan otomatis (FK on delete set null). */
export async function deleteBike(userId: string, id: string): Promise<Bike[]> {
  return withUser(userId, async (trx) => {
    await trx.deleteFrom("bike").where("id", "=", id).execute();
    return readBikes(trx);
  });
}

/** Sepeda ride itu: pilihan pengguna, atau tebakan dari jenis ride dan pilihan terakhirnya. */
export async function readRideBike(trx: Transaction<DB>, ride: { bike_id: string | null; ride_kind: string | null; start_at: Date }) {
  const bikes = await readBikes(trx);
  if (bikes.length === 0) return { bikes, bike: null };
  const last = await trx.selectFrom("activity").select("bike_id").where("bike_id", "is not", null).where("ride_kind", "is not distinct from", ride.ride_kind).where("start_at", "<", ride.start_at).orderBy("start_at", "desc").limit(1).executeTakeFirst();
  return { bikes, bike: pickBike(bikes, { chosenId: ride.bike_id, lastId: last?.bike_id ?? null, rideKind: ride.ride_kind }) };
}
