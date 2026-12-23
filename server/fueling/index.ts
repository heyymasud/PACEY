// Stok fueling, pantangan, dan rencana fueling sesi (FR-FUE-01…09; arsitektur § 3.3e, § 8.6). Aturannya di server/rules/fueling.ts.
import type { Selectable, Transaction } from "kysely";
import { z } from "zod";
import { getConfig } from "../config";
import { withUser } from "../db";
import type { DB, FuelItem as FuelRow } from "../db/types";
import { checkedTags, type FluidTable, type FoodNeeds, FUEL_KINDS, type FuelItem, type FuelPlan, isAllowed, needTerms, OWN_ITEM_TAGS, planFueling, suggestPreRide } from "../rules/fueling";
import { parseTimeOfDay } from "../time";

const SPEED_RIDES = 5;
const MAX_CARB_G = 200;
const MS_TO_KMH = 3.6;

const range = z.tuple([z.number().positive(), z.number().positive()]);
const fluidSchema = z.object({ sip_every_min: range, ml_per_h: range, hot_heat_index_c: z.number() });

export class UnknownFuelItemError extends Error {}

const toItem = (row: Selectable<FuelRow>): FuelItem => ({ id: row.id, name: row.name, kind: row.kind as FuelItem["kind"], carbG: Number(row.carb_g_per_portion), portionDesc: row.portion_desc, tags: row.tags });

async function readNeeds(trx: Transaction<DB>): Promise<FoodNeeds & { rideTime: string | null }> {
  const profile = await trx.selectFrom("profile").select(["vegetarian", "allergies", "food_restrictions", "ride_time"]).executeTakeFirst();
  return { vegetarian: profile?.vegetarian ?? false, avoid: [...(profile?.allergies ?? []), ...(profile?.food_restrictions ?? [])], rideTime: profile?.ride_time ?? null };
}

/** Skrining terbaru yang menentukan (BR-FUE-06). */
async function readMedical(trx: Transaction<DB>): Promise<boolean> {
  const screening = await trx.selectFrom("screening").select("has_medical_condition").orderBy("id", "desc").limit(1).executeTakeFirst();
  return screening?.has_medical_condition ?? false;
}

async function readItems(trx: Transaction<DB>) {
  const rows = await trx.selectFrom("fuel_item").selectAll().orderBy("id").execute();
  const stock = await trx.selectFrom("fuel_stock").select("fuel_item_id").orderBy("added_at", "desc").orderBy("fuel_item_id").execute();
  const items = rows.map((row) => ({ ...toItem(row), own: row.owner_user_id !== null, inStock: stock.some(({ fuel_item_id }) => fuel_item_id === row.id) }));
  return { items, stock: stock.flatMap(({ fuel_item_id }) => items.filter(({ id }) => id === fuel_item_id)) };
}

/** Item terkurasi yang tidak bisa dipastikan aman tidak ditampilkan; item sendiri tetap tampil dengan tanda. */
export async function loadFuelItems(userId: string) {
  return withUser(userId, async (trx) => {
    const needs = await readNeeds(trx);
    const all = (await readItems(trx)).items.map(({ tags, ...item }) => ({ ...item, allowed: isAllowed({ name: item.name, tags }, needs) }));
    const items = all.filter(({ own, allowed }) => own || allowed);
    return { items, hiddenCount: all.length - items.length, needs: needTerms(needs), medical: await readMedical(trx) };
  });
}

export const fuelItemSchema = z.object({
  name: z.string().trim().min(1, "Isi nama item.").max(60, "Maksimal 60 huruf."),
  kind: z.enum(FUEL_KINDS, "Pilih kelompoknya."),
  carbGPerPortion: z.number("Isi gram karbo dari label.").positive("Karbo harus lebih dari 0 gram.").max(MAX_CARB_G, `Maksimal ${MAX_CARB_G} gram per porsi.`),
  portionDesc: z.string().trim().min(1, "Isi ukuran porsinya.").max(60, "Maksimal 60 huruf."),
  /** Pengguna sudah mengecek label terhadap alergi, vegetarian, dan pantangannya. */
  labelChecked: z.boolean(),
});

/** Item sendiri langsung masuk stok. */
export async function addFuelItem(userId: string, input: z.infer<typeof fuelItemSchema>): Promise<{ id: string }> {
  return withUser(userId, async (trx) => {
    const tags = [...OWN_ITEM_TAGS, ...(input.labelChecked ? checkedTags(await readNeeds(trx)) : [])];
    const { id } = await trx.insertInto("fuel_item").values({ owner_user_id: userId, name: input.name, kind: input.kind, carb_g_per_portion: input.carbGPerPortion, portion_desc: input.portionDesc, tags, source: "pengguna" })
      .returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("fuel_stock").values({ user_id: userId, fuel_item_id: id }).execute();
    return { id };
  });
}

export async function saveFuelStock(userId: string, itemIds: string[]): Promise<void> {
  const ids = [...new Set(itemIds)];
  await withUser(userId, async (trx) => {
    const known = ids.length === 0 ? [] : await trx.selectFrom("fuel_item").select("id").where("id", "in", ids).execute();
    if (known.length !== ids.length) throw new UnknownFuelItemError();
    await trx.selectFrom("athlete").select("user_id").forUpdate().execute();
    await trx.deleteFrom("fuel_stock").where("user_id", "=", userId).$if(ids.length > 0, (qb) => qb.where("fuel_item_id", "not in", ids)).execute();
    if (ids.length > 0) await trx.insertInto("fuel_stock").values(ids.map((id) => ({ user_id: userId, fuel_item_id: id }))).onConflict((oc) => oc.doNothing()).execute();
  });
}

/** "Ganti" di kartu Sebelum ride: item lama keluar dari stok, penggantinya masuk paling atas. */
export async function swapFuelStock(userId: string, fromId: string, toId: string, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    const target = await trx.selectFrom("fuel_item").select("id").where("id", "=", toId).executeTakeFirst();
    if (!target) throw new UnknownFuelItemError();
    await trx.deleteFrom("fuel_stock").where("user_id", "=", userId).where("fuel_item_id", "=", fromId).execute();
    await trx.insertInto("fuel_stock").values({ user_id: userId, fuel_item_id: toId, added_at: now }).onConflict((oc) => oc.columns(["user_id", "fuel_item_id"]).doUpdateSet({ added_at: now })).execute();
  });
}

/**
 * Median kecepatan 5 ride terakhir di hari yang sesinya sejenis (EC-FUE-02).
 * ponytail: dicocokkan lewat tanggal; pakai session_assessment setelah S5-02.
 */
async function readSpeedKmh(trx: Transaction<DB>, kind: string): Promise<number | null> {
  const rides = await trx.selectFrom("activity as a").select("a.avg_speed_ms").where("a.is_cycling", "=", true).where("a.avg_speed_ms", ">", "0")
    .where((eb) => eb.exists(eb.selectFrom("session as s").select("s.id").whereRef("s.date", "=", "a.date_local").where("s.kind", "=", kind).where("s.status", "in", ["terjadwal", "digeser", "selesai"])))
    .orderBy("a.start_at", "desc").limit(SPEED_RIDES).execute();
  const speeds = rides.map(({ avg_speed_ms }) => Number(avg_speed_ms)).sort((a, b) => a - b);
  const middle = (speeds.length - 1) / 2;
  const [low, high] = [speeds[Math.floor(middle)], speeds[Math.ceil(middle)]];
  return low === undefined || high === undefined ? null : ((low + high) / 2) * MS_TO_KMH;
}

export async function readFluidTable(): Promise<FluidTable> {
  return fluidSchema.parse(await getConfig("fue.fluid_table"));
}

export type SessionFueling = { plan: FuelPlan; preRide: ReturnType<typeof suggestPreRide> };

export async function readSessionFueling(trx: Transaction<DB>, { kind, durationMin }: { kind: string; durationMin: number }): Promise<SessionFueling> {
  const [fluid, defaultRideTime] = await Promise.all([readFluidTable(), getConfig("ntf.default_ride_time")]);
  const { rideTime, ...needs } = await readNeeds(trx);
  const { items, stock } = await readItems(trx);
  const curated = items.filter(({ own }) => !own);
  const plan = planFueling({
    durationMin, needs, fluid, curated, stock, medical: await readMedical(trx),
    avgSpeedKmh: await readSpeedKmh(trx, kind), heatIndexC: null, // prakiraan: S6-02
  });
  return { plan, preRide: suggestPreRide(parseTimeOfDay(rideTime ?? String(defaultRideTime)), curated, needs) };
}
