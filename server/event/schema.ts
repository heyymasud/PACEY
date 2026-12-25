// Bentuk data event dari klien (FR-EVT-01, FR-EVT-08). Pesan tampil per isian.
import { z } from "zod";
import { t } from "../i18n";
import { EVENT_KINDS } from "../rules/event";
import { MAX_CLIMBS, MAX_PROFILE, MAX_ROUTE_M, MAX_STATIONS } from "../rules/gpx";

export const MAX_NAME = 80;
const MAX_KM = MAX_ROUTE_M / 1000;
const MAX_ELEVATION_M = 20_000;

const km = z.number().min(0).max(MAX_KM);
const meters = z.number().min(-500).max(9_000);
/** Ringkasan dari `readRoute`; dikirim kembali oleh formulir karena file GPX-nya tidak disimpan. */
export const routeSchema = z.object({
  profile: z.array(z.object({ km, m: meters })).max(MAX_PROFILE),
  climbs: z.array(z.object({ fromKm: km, toKm: km, gainM: z.number().min(0).max(MAX_ELEVATION_M), gradePct: z.number().min(0).max(100) })).max(MAX_CLIMBS),
});
export type EventRoute = z.infer<typeof routeSchema>;

const distanceError = () => t("Isi jarak 5 sampai {max} km.", { max: MAX_KM });
const elevationError = () => t("Isi elevasi 0 sampai {max} m, atau kosongkan.", { max: MAX_ELEVATION_M });
export const eventSchema = z.object({
  name: z.string().trim().min(1, "Isi nama event.").max(MAX_NAME, { error: () => t("Maksimal {max} huruf.", { max: MAX_NAME }) }),
  date: z.iso.date("Isi tanggal event."),
  kind: z.enum(EVENT_KINDS, "Pilih jenis event."),
  distanceKm: z.number({ error: distanceError }).min(5, { error: distanceError }).max(MAX_KM, { error: distanceError }),
  elevationM: z.number({ error: elevationError }).min(0, { error: elevationError }).max(MAX_ELEVATION_M, { error: elevationError }).nullable(),
  waterStationsKm: z.array(z.number({ error: "Isi km water station dengan angka, dipisah koma." }).positive("Isi km water station dengan angka, dipisah koma.")).max(MAX_STATIONS, { error: () => t("Maksimal {max} isian.", { max: MAX_STATIONS }) })
    .transform((stations) => [...new Set(stations)].sort((a, b) => a - b)),
  route: routeSchema.nullable(),
  isMain: z.boolean(),
}).refine(({ waterStationsKm, distanceKm }) => waterStationsKm.every((station) => station <= distanceKm), { path: ["waterStationsKm"], error: "Water station harus di dalam jarak event." });
export type EventInput = z.infer<typeof eventSchema>;

/** Bagian event yang dibaca pengguna, dipakai kartu usulan Coach. */
export const eventCardSchema = z.object({ name: z.string(), date: z.string(), kind: z.enum(EVENT_KINDS), distanceKm: z.number(), elevationM: z.number().nullable(), isMain: z.boolean() });
