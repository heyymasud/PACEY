// Bentuk data profil dari klien (FR-ONB-02/04/05/07/08). Dipakai onboarding dan Pengaturan; pesan tampil per field.
import { z } from "zod";
import { t } from "../i18n";
import { LANGUAGES, TONES } from "../ai/voice";

/** Aturan latihan remaja & izin wali baru ada di R2 (BR-SAF-09). */
const MIN_AGE = 18;
const MAX_AGE = 100;
const MAX_ITEMS = 20;

const choice = <const T extends readonly [string, ...string[]]>(values: T) => z.enum(values, { error: "Pilih salah satu." });
const range = (min: number, max: number, unit: string) => {
  const error = () => t("Isi angka {min} sampai {max} {unit}.", { min, max, unit });
  return z.number({ error }).min(min, { error }).max(max, { error });
};
const textList = z.array(z.string().trim().min(1).max(60, { error: "Maksimal 60 huruf per isian." })).max(MAX_ITEMS, { error: () => t("Maksimal {max} isian.", { max: MAX_ITEMS }) })
  .transform((items) => [...new Set(items.map((item) => item.toLowerCase()))]);

/** "babi" dicakup pilihan tetap "Halal saja" (keputusan pemilik 2026-12-23). */
const restrictionList = textList.transform((items) => [...new Set(items.map((item) => (item === "babi" ? "halal" : item)))]);

export const deviceSchema = z.object({
  hrSensor: choice(["pergelangan", "chest_strap", "armband"]),
  deviceName: z.string().trim().max(80, { error: "Maksimal 80 huruf." }).nullable().transform((name) => name || null),
});

export const profileSchema = z.object({
  birthYear: z.number({ error: "Isi tahun lahir." }).int({ error: "Isi tahun lahir." }).superRefine((year, ctx) => {
    const age = new Date().getFullYear() - year;
    if (age > MAX_AGE || age < 0) ctx.addIssue({ code: "custom", message: "Periksa lagi tahun lahirmu." });
    // Hanya tahun lahir yang disimpan: selisih tepat 18 bisa masih 17 tahun, jadi ikut ditolak.
    else if (age <= MIN_AGE) ctx.addIssue({ code: "custom", message: t("PACEY hanya untuk yang sudah pasti {age} tahun: kelahiran {year} atau sebelumnya.", { age: MIN_AGE, year: new Date().getFullYear() - MIN_AGE - 1 }) });
  }),
  sex: choice(["pria", "wanita"]),
  weightKg: range(30, 250, "kg"),
  heightCm: range(120, 230, "cm"),
  wilayahCode: z.string({ error: "Pilih kelurahanmu." }).regex(/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/, { error: "Pilih kelurahanmu." }),
  bikes: z.array(choice(["road", "mtb", "gravel", "harian"])).min(1, { error: "Pilih minimal satu sepeda." }).transform((bikes) => [...new Set(bikes)]),
  vegetarian: z.boolean(),
  allergies: textList,
  foodRestrictions: restrictionList,
});

const goal = choice(["performa", "bugar", "turun_berat"]); // "event" baru di R1

export const goalsSchema = z.object({ primary: goal, secondary: goal.nullable() })
  .refine((goals) => goals.primary !== goals.secondary, { path: ["secondary"], error: "Pilih target kedua yang berbeda." });

const daySchema = z.object({ available: z.boolean(), maxMinutes: z.number({ error: "Isi menit di hari yang bisa." }).int({ error: "Isi menit tanpa koma." }).max(600, { error: "Maksimal 600 menit." }) })
  .refine((day) => !day.available || day.maxMinutes >= 30, { error: "Minimal 30 menit di hari yang bisa." })
  .transform((day) => (day.available ? day : { available: false, maxMinutes: 0 }));

export const scheduleSchema = z.object({
  /** Indeks 0 = Senin. */
  days: z.array(daySchema).length(7),
  longRideWeekday: z.number().int().min(0).max(6).nullable(),
  rideTime: z.string().regex(/^([01]\d|2[0-3]):(00|30)$/, { error: "Pilih jam kelipatan 30 menit." }),
}).refine(({ days, longRideWeekday }) => (longRideWeekday === null ? days.every((day) => !day.available) : days[longRideWeekday]?.available), {
  path: ["longRideWeekday"], error: "Pilih hari ride panjang dari hari yang bisa.",
});

export const languageSchema = z.object({ language: choice(LANGUAGES) });
export const toneSchema = z.object({ tone: choice(TONES) });
