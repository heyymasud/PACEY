// Baca & simpan profil (FR-ONB-04/05/07/08/12). Program yang sudah tersusun tidak disentuh: perubahan berlaku minggu depan (BR-PRG-13).
import { sql, type Transaction, type Updateable } from "kysely";
import { withUser } from "../db";
import type { DB, Profile } from "../db/types";
import { canUpload, canUseApiKey, isOAuthConfigured } from "../intervals/oauth";
import { hasForecast } from "../weather/bmkg";
import { findWilayah, resolveForecastWilayah, type Wilayah } from "../wilayah";
import { deviceSchema, goalsSchema, languageSchema, profileSchema, scheduleSchema, toneSchema } from "./schema";

export type SaveResult = { wilayahReplaced?: { chosen: string; used: string } };
type Save = (trx: Transaction<DB>, userId: string) => Promise<void>;
/** Validasi & panggilan jaringan selesai dulu; `save` hanya menulis, supaya transaksi tetap singkat. */
type Prepared = { save: Save; result: SaveResult };
type HasForecast = (code: string) => Promise<boolean | null>;

export class UnknownWilayahError extends Error {}

const only = (save: Save): Prepared => ({ save, result: {} });

function prepareDevice(data: unknown): Prepared {
  const { hrSensor, deviceName } = deviceSchema.parse(data);
  const values = { hr_sensor: hrSensor, device_name: deviceName };
  return only(async (trx, userId) => {
    await trx.insertInto("device").values({ user_id: userId, ...values }).onConflict((oc) => oc.column("user_id").doUpdateSet(values)).execute();
  });
}

function prepareGoals(data: unknown): Prepared {
  const { primary, secondary } = goalsSchema.parse(data);
  const values = { primary_goal: primary, secondary_goal: secondary };
  return only(async (trx, userId) => {
    await trx.insertInto("goal").values({ user_id: userId, ...values }).onConflict((oc) => oc.column("user_id").doUpdateSet(values)).execute();
  });
}

async function upsertProfile(trx: Transaction<DB>, userId: string, values: Omit<Updateable<Profile>, "user_id">): Promise<void> {
  await trx.insertInto("profile").values({ user_id: userId, ...values }).onConflict((oc) => oc.column("user_id").doUpdateSet(values)).execute();
}

function prepareSchedule(data: unknown): Prepared {
  const { days, longRideWeekday, rideTime } = scheduleSchema.parse(data);
  return only(async (trx, userId) => {
    await trx.insertInto("schedule_day")
      .values(days.map((day, weekday) => ({ user_id: userId, weekday, available: day.available, max_minutes: day.maxMinutes })))
      .onConflict((oc) => oc.columns(["user_id", "weekday"]).doUpdateSet((eb) => ({ available: eb.ref("excluded.available"), max_minutes: eb.ref("excluded.max_minutes") })))
      .execute();
    await upsertProfile(trx, userId, { long_ride_weekday: longRideWeekday, ride_time: rideTime });
  });
}

async function prepareProfile(data: unknown, askForecast: HasForecast): Promise<Prepared> {
  const input = profileSchema.parse(data);
  const chosen = await findWilayah(input.wilayahCode);
  if (!chosen) throw new UnknownWilayahError();
  const used: Wilayah = await resolveForecastWilayah(chosen, askForecast);
  return {
    result: used.code === chosen.code ? {} : { wilayahReplaced: { chosen: chosen.kelurahan, used: used.kelurahan } },
    save: async (trx, id) => {
      await upsertProfile(trx, id, {
        birth_year: input.birthYear, sex: input.sex, weight_kg: input.weightKg, height_cm: input.heightCm,
        city: used.kabkota, adm4_code: used.code, bikes: input.bikes,
        vegetarian: input.vegetarian, allergies: input.allergies, food_restrictions: input.foodRestrictions,
      });
      await trx.updateTable("athlete").set({ timezone: chosen.timezone }).execute(); // BR-NTF-03; satu kota = satu zona waktu
    },
  };
}

export const SECTIONS = ["profile", "schedule", "device", "goals", "language", "tone"] as const;
export type Section = (typeof SECTIONS)[number];

export async function prepareSection(section: Section, data: unknown, askForecast: HasForecast = hasForecast): Promise<Prepared> {
  switch (section) {
    case "profile": return prepareProfile(data, askForecast);
    case "schedule": return prepareSchedule(data);
    case "device": return prepareDevice(data);
    case "goals": return prepareGoals(data);
    case "language": {
      const values = languageSchema.parse(data);
      return only(async (trx) => { await trx.updateTable("athlete").set(values).execute(); });
    }
    case "tone": {
      const values = toneSchema.parse(data);
      return only(async (trx) => { await trx.updateTable("athlete").set(values).execute(); });
    }
  }
}

export async function saveSection(section: Section, userId: string, data: unknown, askForecast?: HasForecast): Promise<SaveResult> {
  const { save, result } = await prepareSection(section, data, askForecast);
  await withUser(userId, (trx) => save(trx, userId));
  return result;
}

/** Semua isian pengguna untuk onboarding dan Pengaturan. Bagian yang belum diisi = null. */
export async function loadSettings(userId: string) {
  return withUser(userId, async (trx) => {
    const athlete = await trx.selectFrom("athlete").select(["role", "onboarding_step", "locked_reason", "language", "tone"]).executeTakeFirstOrThrow();
    const profile = await trx.selectFrom("profile").leftJoin("wilayah", "wilayah.adm4_code", "profile.adm4_code").selectAll("profile")
      .select(["wilayah.kelurahan", "wilayah.kecamatan", "wilayah.kabkota", "wilayah.provinsi"]).executeTakeFirst();
    const days = await trx.selectFrom("schedule_day").select(["available", "max_minutes"]).orderBy("weekday").execute();
    const device = await trx.selectFrom("device").select(["hr_sensor", "device_name"]).executeTakeFirst();
    const goal = await trx.selectFrom("goal").select(["primary_goal", "secondary_goal"]).executeTakeFirst();
    const connection = await trx.selectFrom("connection").select(["status", "method", "scopes"]).executeTakeFirst();
    const lastActivity = await trx.selectFrom("activity").select("device_name").where("device_name", "is not", null).orderBy("start_at", "desc").limit(1).executeTakeFirst();
    const pause = await trx.selectFrom("pause").select(sql<string>`(started_at at time zone (select timezone from athlete where user_id = pause.user_id))::date::text`.as("since")).where("ended_at", "is", null).executeTakeFirst();
    const screening = await trx.selectFrom("screening").select(["result", "doctor_cleared_at"]).orderBy("id", "desc").limit(1).executeTakeFirst();
    return {
      isAdmin: athlete.role === "admin",
      onboardingStep: athlete.onboarding_step,
      locked: athlete.locked_reason,
      /** Tanggal mulai jeda; null = program berjalan. */
      pausedSince: pause?.since ?? null,
      language: athlete.language,
      tone: athlete.tone,
      connection: { status: connection?.status ?? "belum", canUpload: connection?.status === "terhubung" && canUpload(connection), oauthAvailable: isOAuthConfigured(), apiKeyAllowed: canUseApiKey(athlete.role === "admin"), deviceHint: lastActivity?.device_name ?? null },
      device: device ? { hrSensor: device.hr_sensor, deviceName: device.device_name } : null,
      profile: profile?.birth_year && profile.adm4_code ? {
        birthYear: profile.birth_year, sex: profile.sex, weightKg: Number(profile.weight_kg), heightCm: Number(profile.height_cm),
        wilayah: { code: profile.adm4_code, kelurahan: profile.kelurahan, kecamatan: profile.kecamatan, kabkota: profile.kabkota, provinsi: profile.provinsi },
        bikes: profile.bikes, vegetarian: profile.vegetarian, allergies: profile.allergies, foodRestrictions: profile.food_restrictions,
      } : null,
      goals: goal ? { primary: goal.primary_goal, secondary: goal.secondary_goal } : null,
      schedule: days.length === 7 ? {
        days: days.map((day) => ({ available: day.available, maxMinutes: day.max_minutes })),
        longRideWeekday: profile?.long_ride_weekday ?? null, rideTime: profile?.ride_time?.slice(0, 5) ?? null,
      } : null,
      screening: screening ? { result: screening.result, doctorCleared: screening.doctor_cleared_at !== null } : null,
    };
  });
}
