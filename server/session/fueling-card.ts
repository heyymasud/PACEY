// Kartu usulan level fueling Terlatih: dibuat setelah ride diproses, berlaku hanya setelah pengguna setuju (FR-FUE-06, BR-FUE-02).
import type { Transaction } from "kysely";
import { z } from "zod";
import { getConfig } from "../config";
import type { DB } from "../db/types";
import { readMedical } from "../fueling/medical";
import { canOfferTrained, type FuelLevel, type LevelFacts, TRAINED_ABOVE_MIN, type TrainedUnlock } from "../rules/fueling-level";

export const FUEL_LEVEL_CARD = "level_fueling";
const DAY_MS = 86_400_000;
const payloadSchema = z.object({ ctl: z.number(), longRides: z.number() });
const unlockSchema = z.object({ ctl_min: z.number(), long_rides_min: z.number(), reoffer_days: z.number() });

const readUnlock = async (): Promise<TrainedUnlock> => unlockSchema.parse(await getConfig("fue.trained_unlock"));
const selectCards = (trx: Transaction<DB>) => trx.selectFrom("action_card").where("kind", "=", FUEL_LEVEL_CARD);

export const readFuelLevel = async (trx: Transaction<DB>): Promise<FuelLevel> => ((await trx.selectFrom("athlete").select("fuel_level").executeTakeFirstOrThrow()).fuel_level === "terlatih" ? "terlatih" : "standar");

async function readFacts(trx: Transaction<DB>, now: Date): Promise<LevelFacts> {
  const { locked_reason } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
  const pause = await trx.selectFrom("pause").select("id").where("ended_at", "is", null).executeTakeFirst();
  const fitness = await trx.selectFrom("wellness").select("ctl").where("ctl", "is not", null).orderBy("date", "desc").limit(1).executeTakeFirst();
  const { count } = await trx.selectFrom("activity").select((eb) => eb.fn.countAll<string>().as("count")).where("is_cycling", "=", true).where("moving_time_s", ">", TRAINED_ABOVE_MIN * 60).executeTakeFirstOrThrow();
  const refused = await selectCards(trx).select("decided_at").where("status", "=", "rejected").orderBy("decided_at", "desc").limit(1).executeTakeFirst();
  return {
    level: await readFuelLevel(trx), medical: await readMedical(trx), stopped: locked_reason !== null || pause !== undefined,
    ctl: fitness?.ctl == null ? null : Number(fitness.ctl), longRides: Number(count),
    daysSinceRefused: refused?.decided_at ? (now.getTime() - refused.decided_at.getTime()) / DAY_MS : null,
  };
}

export async function proposeFuelLevel(trx: Transaction<DB>, userId: string, now: Date): Promise<void> {
  const facts = await readFacts(trx, now);
  if (!canOfferTrained(facts, await readUnlock())) return;
  if (await selectCards(trx).select("id").where("status", "=", "pending").executeTakeFirst()) return;
  await trx.insertInto("action_card").values({ user_id: userId, kind: FUEL_LEVEL_CARD, payload: JSON.stringify({ ctl: Math.round(facts.ctl ?? 0), longRides: facts.longRides }), created_at: now }).execute();
}

/** Usulan yang menunggu dan masih berlaku: kondisi medis atau jeda yang datang belakangan menyembunyikannya. */
export async function readFuelLevelCard(trx: Transaction<DB>, oldest: Date, now: Date) {
  const card = await selectCards(trx).select(["id", "payload"]).where("status", "=", "pending").where("created_at", ">", oldest).executeTakeFirst();
  return card && canOfferTrained(await readFacts(trx, now), await readUnlock()) ? { id: card.id, ...payloadSchema.parse(card.payload) } : null;
}

export async function acceptFuelLevel(trx: Transaction<DB>, now: Date): Promise<boolean> {
  if (!canOfferTrained(await readFacts(trx, now), await readUnlock())) return false;
  await trx.updateTable("athlete").set({ fuel_level: "terlatih" }).execute();
  return true;
}

/** "Kembali ke Standar" langsung berlaku dan dihitung sebagai penolakan, supaya tidak ditawarkan lagi di ride berikutnya. */
export async function resetFuelLevel(trx: Transaction<DB>, now: Date): Promise<void> {
  await trx.updateTable("athlete").set({ fuel_level: "standar" }).execute();
  await trx.updateTable("action_card").set({ status: "rejected", decided_at: now }).where("kind", "=", FUEL_LEVEL_CARD).where("status", "=", "accepted").execute();
}
