// Stok fueling, pantangan, dan rencana fueling sesi (FR-FUE-01…09; arsitektur § 3.3e, § 8.6). Aturannya di server/rules/fueling.ts.
import type { Selectable, Transaction } from "kysely";
import { t } from "../i18n";
import { z } from "zod";
import { getConfig } from "../config";
import { lockAthlete, withUser } from "../db";
import type { DB, FuelItem as FuelRow } from "../db/types";
import { readFuelLevel, resetFuelLevel } from "../session/fueling-card";
import { readMedical } from "./medical";
import { type FluidTable, type FuelPlan, hasUsable, pickDefaults, planFueling } from "../rules/fueling";
import { checkedTags, type FoodNeeds, freeTextTerms, FUEL_KINDS, type FuelItem, judgeFood, needTerms, OWN_ITEM_TAGS, suggestMeals, suggestPreRide, visibilityTags } from "../rules/fueling-food";

const SPEED_RIDES = 5;
const MAX_CARB_G = 200;
const MAX_TERMS = 60;
const MS_TO_KMH = 3.6;

const range = z.tuple([z.number().positive(), z.number().positive()]);
const fluidSchema = z.object({ sip_every_min: range, ml_per_h: range, hot_heat_index_c: z.number() });

export class UnknownFuelItemError extends Error {}

const toItem = (row: Selectable<FuelRow>): FuelItem => ({ id: row.id, name: row.name, kind: row.kind as FuelItem["kind"], carbG: Number(row.carb_g_per_portion), portionDesc: row.portion_desc, tags: row.tags });

async function readNeeds(trx: Transaction<DB>): Promise<FoodNeeds> {
  const profile = await trx.selectFrom("profile").select(["vegetarian", "allergies", "food_restrictions"]).executeTakeFirst();
  return { vegetarian: profile?.vegetarian ?? false, avoid: [...(profile?.allergies ?? []), ...(profile?.food_restrictions ?? [])] };
}

/** Hanya pantangan yang benar-benar dikonfirmasi: yang ditambahkan di tab lain harus dicek lagi. */
const confirmedTerms = async (trx: Transaction<DB>, checkedFor: string[]) => needTerms(await readNeeds(trx)).filter((term) => checkedFor.includes(term));


async function readItems(trx: Transaction<DB>) {
  const rows = await trx.selectFrom("fuel_item").selectAll().orderBy("id").execute();
  const stock = await trx.selectFrom("fuel_stock").select("fuel_item_id").orderBy("added_at", "desc").orderBy("fuel_item_id").execute();
  const visibility = await trx.selectFrom("fuel_visibility").select(["fuel_item_id", "hidden", "checked_for"]).execute();
  const correctionOf = (id: string) => visibility.filter(({ fuel_item_id }) => fuel_item_id === id).flatMap(({ hidden, checked_for }) => visibilityTags({ hidden, checkedFor: checked_for }));
  const items = rows.map((row) => ({ ...toItem(row), tags: [...row.tags, ...correctionOf(row.id)], own: row.owner_user_id !== null, inStock: stock.some(({ fuel_item_id }) => fuel_item_id === row.id) }));
  return { items, stock: stock.flatMap(({ fuel_item_id }) => items.filter(({ id }) => id === fuel_item_id)) };
}

/** Semua item beserta alasan bila disembunyikan (BR-FUE-05). */
export async function loadFuelItemsIn(trx: Transaction<DB>) {
  const needs = await readNeeds(trx);
  return (await readItems(trx)).items.map(({ tags, ...item }) => ({ ...item, ...judgeFood({ name: item.name, tags, own: item.own }, needs) }));
}

export async function loadFuelItems(userId: string) {
  return withUser(userId, async (trx) => {
    const needs = await readNeeds(trx);
    return { items: await loadFuelItemsIn(trx), needs: needTerms(needs), freeText: freeTextTerms(needs), medical: await readMedical(trx), level: await readFuelLevel(trx) };
  });
}

/** Naik ke Terlatih hanya lewat kartu usulan; turunnya bebas kapan saja (FR-FUE-06). */
export const setStandardLevel = (userId: string, now = new Date()): Promise<void> => withUser(userId, async (trx) => {
  await lockAthlete(trx);
  await resetFuelLevel(trx, now);
});

export const fuelItemSchema = z.object({
  name: z.string().trim().min(1, "Isi nama item.").max(60, "Maksimal 60 huruf."),
  kind: z.enum(FUEL_KINDS, "Pilih kelompoknya."),
  carbGPerPortion: z.number("Isi gram karbo dari label.").positive("Karbo harus lebih dari 0 gram.").max(MAX_CARB_G, { error: () => t("Maksimal {max} gram per porsi.", { max: MAX_CARB_G }) }),
  portionDesc: z.string().trim().min(1, "Isi ukuran porsinya.").max(60, "Maksimal 60 huruf."),
  /** Pantangan yang labelnya sudah dicek pengguna, persis seperti yang tampil di formulirnya. */
  checkedFor: z.array(z.string().max(60)).max(MAX_TERMS),
});

/** Item sendiri langsung masuk stok. */
export async function addFuelItem(userId: string, input: z.infer<typeof fuelItemSchema>): Promise<{ id: string }> {
  return withUser(userId, async (trx) => {
    const tags = [...OWN_ITEM_TAGS, ...checkedTags(await confirmedTerms(trx, input.checkedFor))];
    const { id } = await trx.insertInto("fuel_item").values({ owner_user_id: userId, name: input.name, kind: input.kind, carb_g_per_portion: input.carbGPerPortion, portion_desc: input.portionDesc, tags, source: "pengguna" })
      .returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("fuel_stock").values({ user_id: userId, fuel_item_id: id }).execute();
    return { id };
  });
}

export const fuelVisibilitySchema = z.object({ itemId: z.string().regex(/^\d{1,18}$/), hidden: z.boolean(), checkedFor: z.array(z.string().max(60)).max(MAX_TERMS) });

/** Koreksi pengguna untuk satu item. */
export async function saveFuelVisibility(userId: string, { itemId, hidden, checkedFor }: z.infer<typeof fuelVisibilitySchema>): Promise<void> {
  await withUser(userId, async (trx) => {
    const item = await trx.selectFrom("fuel_item").select("id").where("id", "=", itemId).executeTakeFirst();
    if (!item) throw new UnknownFuelItemError();
    const confirmed = await confirmedTerms(trx, checkedFor);
    const previous = await trx.selectFrom("fuel_visibility").select("checked_for").where("fuel_item_id", "=", itemId).executeTakeFirst();
    // Menyembunyikan atau menampilkan lagi tidak menghapus pengecekan sebelumnya.
    const checked_for = [...new Set([...(previous?.checked_for ?? []), ...confirmed])];
    await trx.insertInto("fuel_visibility").values({ user_id: userId, fuel_item_id: itemId, hidden, checked_for })
      .onConflict((oc) => oc.columns(["user_id", "fuel_item_id"]).doUpdateSet({ hidden, checked_for })).execute();
  });
}

export async function saveFuelStock(userId: string, itemIds: string[]): Promise<void> {
  const ids = [...new Set(itemIds)];
  await withUser(userId, async (trx) => {
    const known = ids.length === 0 ? [] : await trx.selectFrom("fuel_item").select("id").where("id", "in", ids).execute();
    if (known.length !== ids.length) throw new UnknownFuelItemError();
    await lockAthlete(trx);
    await trx.deleteFrom("fuel_stock").where("user_id", "=", userId).$if(ids.length > 0, (qb) => qb.where("fuel_item_id", "not in", ids)).execute();
    if (ids.length > 0) await trx.insertInto("fuel_stock").values(ids.map((id) => ({ user_id: userId, fuel_item_id: id }))).onConflict((oc) => oc.doNothing()).execute();
  });
}

/** "Ganti" di kartu Sebelum ride: item lama keluar dari stok, penggantinya masuk paling atas. Saat rencananya masih memakai daftar bawaan, item bawaan lainnya ikut disimpan supaya tidak hilang dari rencana. */
export async function swapFuelStock(userId: string, fromId: string, toId: string, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    const target = await trx.selectFrom("fuel_item").select("id").where("id", "=", toId).executeTakeFirst();
    if (!target) throw new UnknownFuelItemError();
    const needs = await readNeeds(trx);
    const { items, stock } = await readItems(trx);
    const kept = hasUsable(stock, needs) ? [] : pickDefaults(items.filter(({ own }) => !own), needs).filter(({ id }) => id !== fromId && id !== toId);
    const earlier = new Date(now.getTime() - 1000);
    if (kept.length > 0) await trx.insertInto("fuel_stock").values(kept.map(({ id }) => ({ user_id: userId, fuel_item_id: id, added_at: earlier }))).onConflict((oc) => oc.doNothing()).execute();
    await trx.deleteFrom("fuel_stock").where("user_id", "=", userId).where("fuel_item_id", "=", fromId).execute();
    await trx.insertInto("fuel_stock").values({ user_id: userId, fuel_item_id: toId, added_at: now }).onConflict((oc) => oc.columns(["user_id", "fuel_item_id"]).doUpdateSet({ added_at: now })).execute();
  });
}

/** Median kecepatan 5 ride terakhir yang terpasang ke sesi sejenis (EC-FUE-02). */
async function readSpeedKmh(trx: Transaction<DB>, kind: string): Promise<number | null> {
  const rides = await trx.selectFrom("activity as a").innerJoin("session as s", "s.id", "a.session_id").select("a.avg_speed_ms").where("a.avg_speed_ms", ">", "0").where("s.kind", "=", kind)
    .orderBy("a.start_at", "desc").limit(SPEED_RIDES).execute();
  const speeds = rides.map(({ avg_speed_ms }) => Number(avg_speed_ms)).sort((a, b) => a - b);
  const middle = (speeds.length - 1) / 2;
  const [low, high] = [speeds[Math.floor(middle)], speeds[Math.ceil(middle)]];
  return low === undefined || high === undefined ? null : ((low + high) / 2) * MS_TO_KMH;
}

/** Evaluasi umum setelah ride (FR-FUE-03): patokan karbo dari durasinya, dan ide makan setelahnya yang lolos pantangan. Tanpa angka bila ada kondisi medis (BR-FUE-06). */
export async function readRideFueling(trx: Transaction<DB>, durationMin: number) {
  const needs = await readNeeds(trx);
  const curated = (await readItems(trx)).items.filter(({ own }) => !own);
  const plan = planFueling({ level: await readFuelLevel(trx), durationMin, needs, fluid: await readFluidTable(), curated, stock: [], medical: await readMedical(trx), avgSpeedKmh: null, heatIndexC: null });
  return {
    medical: plan.medical,
    carbs: plan.carbs && { gPerHour: plan.carbs.gPerHour, isMaximum: plan.carbs.isMaximum, totalG: plan.carbs.totalG },
    recoveryIdeas: suggestMeals(curated, needs),
  };
}

export async function readFluidTable(): Promise<FluidTable> {
  return fluidSchema.parse(await getConfig("fue.fluid_table"));
}

export type SessionFueling = { plan: FuelPlan; preRide: ReturnType<typeof suggestPreRide> };

export async function readSessionFueling(trx: Transaction<DB>, { kind, durationMin, startMin, heatIndexC, speedKmh }: { kind: string; durationMin: number; startMin: number; heatIndexC: number | null; /** Sudah diketahui (event); tanpa ini dibaca dari ride sejenis. */ speedKmh?: number }): Promise<SessionFueling> {
  const fluid = await readFluidTable();
  const needs = await readNeeds(trx);
  const { items, stock } = await readItems(trx);
  const curated = items.filter(({ own }) => !own);
  const plan = planFueling({
    level: await readFuelLevel(trx), durationMin, needs, fluid, curated, stock, medical: await readMedical(trx),
    avgSpeedKmh: speedKmh ?? (await readSpeedKmh(trx, kind)), heatIndexC,
  });
  return { plan, preRide: suggestPreRide(startMin, curated, needs) };
}
