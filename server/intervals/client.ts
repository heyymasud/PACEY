// Satu-satunya pintu ke REST API intervals.icu (arsitektur § 4.1). Nama field API hanya dikenal di file ini.
import { z } from "zod";
import { logger } from "../logger";
import { IntervalsAuthError, IntervalsDeferredError, IntervalsHttpError, IntervalsUnavailableError } from "./errors";
import { reserveRequest } from "./usage";

const BASE_URL = "https://intervals.icu/api/v1";
export const USER_AGENT = "PACEY/1.0"; // user-agent generik dapat diblok Cloudflare (arsitektur § 4.1)
const TIMEOUT_MS = 30_000;
/** 8 request/detik, di bawah batas resmi 10/detik per IP. */
const SPACING_MS = 1000 / 8;
const DEFAULT_RETRY_AFTER_S = 60;

const activitySchema = z.object({
  id: z.string(),
  type: z.string(),
  source: z.string().nullish(),
  device_name: z.string().nullish(),
  start_date: z.string(),
  start_date_local: z.string(),
  moving_time: z.number().nullish(),
  elapsed_time: z.number().nullish(),
  distance: z.number().nullish(),
  total_elevation_gain: z.number().nullish(),
  average_speed: z.number().nullish(),
  icu_training_load: z.number().nullish(),
  icu_hr_zones: z.array(z.number()).nullish(),
  analyzed: z.string().nullish(),
});
const ACTIVITY_FIELDS = Object.keys(activitySchema.shape).join(",");

const wellnessSchema = z.object({
  id: z.iso.date(),
  sleepSecs: z.number().nullish(),
  restingHR: z.number().nullish(),
  weight: z.number().nullish(),
  ctl: z.number().nullish(),
  atl: z.number().nullish(),
});
const streamSchema = z.object({ type: z.string(), data: z.array(z.number().nullable()).nullish() });
const rideSettingsSchema = z.object({ hr_zones: z.array(z.number()).nullish(), max_hr: z.number().nullish() });
const athleteSchema = z.object({ id: z.string() });
const uploadSchema = z.object({ activities: z.array(z.object({ id: z.string() })).nullish() });

export type IntervalsActivity = z.infer<typeof activitySchema>;
export type IntervalsWellness = z.infer<typeof wellnessSchema>;
export type IntervalsStreams = Record<"time" | "heartrate" | "velocity_smooth", (number | null)[]>;
export type IntervalsAuth = { method: "api_key" | "oauth"; token: string };
export type IntervalsClient = ReturnType<typeof createIntervalsClient>;

// ponytail: pembatas & jeda 429 per proses; web hanya memakai segelintir request. Pindah ke PostgreSQL bila ada >1 worker.
let nextSlotAt = 0;
const blockedUntil = new Map<string, number>();

async function waitForSlot(): Promise<void> {
  const now = Date.now();
  const slot = Math.max(now, nextSlotAt);
  nextSlotAt = slot + SPACING_MS;
  if (slot > now) await new Promise((resolve) => setTimeout(resolve, slot - now));
}

/** Retry-After berupa detik atau tanggal HTTP. */
function parseRetryAfter(header: string | null): Date {
  const seconds = Number(header);
  if (header && Number.isFinite(seconds)) return new Date(Date.now() + seconds * 1000);
  const at = Date.parse(header ?? "");
  return new Date(Number.isNaN(at) ? Date.now() + DEFAULT_RETRY_AFTER_S * 1000 : at);
}

/** Aktivitas Strava dibuang (BR-DAT-02): API hanya mengirim objek kosong untuknya. */
function parseActivity(raw: unknown): IntervalsActivity | null {
  if (z.object({ source: z.literal("STRAVA") }).safeParse(raw).success) return null;
  const parsed = activitySchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  logger.warn({ issues: parsed.error.issues }, "aktivitas intervals.icu tidak dikenali, dilewati");
  return null;
}

export function createIntervalsClient(userId: string, auth: IntervalsAuth, options: { priority?: boolean } = {}) {
  const authorization = auth.method === "oauth" ? `Bearer ${auth.token}` : `Basic ${Buffer.from(`API_KEY:${auth.token}`).toString("base64")}`;

  async function request<T>(path: string, schema: z.ZodType<T>, query: Record<string, string> = {}, body?: object): Promise<T> {
    const blocked = blockedUntil.get(userId) ?? 0;
    if (blocked > Date.now()) throw new IntervalsDeferredError(new Date(blocked), "masih dalam Retry-After");
    await reserveRequest(userId, options.priority ?? false);
    await waitForSlot();
    const search = new URLSearchParams(query).toString();
    /** FormData = unggah file (POST; fetch menulis content-type-nya); objek lain = perubahan pengaturan. */
    const isUpload = body instanceof FormData;
    const response = await fetch(`${BASE_URL}${path}${search && `?${search}`}`, {
      headers: { authorization, "user-agent": USER_AGENT, accept: "application/json", ...(body && !isUpload && { "content-type": "application/json" }) },
      ...(body && { method: isUpload ? "POST" : "PUT", body: isUpload ? body : JSON.stringify(body) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch((cause: unknown) => {
      throw new IntervalsUnavailableError(`intervals.icu tidak terjangkau untuk ${path}`, { cause });
    });
    if (response.status === 401 || response.status === 403) throw new IntervalsAuthError(response.status);
    if (response.status === 429) {
      const retryAt = parseRetryAfter(response.headers.get("retry-after"));
      blockedUntil.set(userId, retryAt.getTime());
      throw new IntervalsDeferredError(retryAt, "429");
    }
    if (!response.ok) throw new IntervalsHttpError(response.status, path);
    try {
      return schema.parse(await response.json());
    } catch (cause) {
      throw new IntervalsUnavailableError(`jawaban intervals.icu tidak dikenali untuk ${path}`, { cause });
    }
  }

  return {
    async getAthleteId(athleteId: string): Promise<string> {
      return (await request(`/athlete/${encodeURIComponent(athleteId)}`, athleteSchema)).id;
    },
    async listActivities(athleteId: string, oldest: string, limit?: number): Promise<IntervalsActivity[]> {
      const raw = await request(`/athlete/${encodeURIComponent(athleteId)}/activities`, z.array(z.unknown()), { oldest, fields: ACTIVITY_FIELDS, ...(limit ? { limit: String(limit) } : {}) });
      return raw.flatMap((item) => parseActivity(item) ?? []);
    },
    async getActivity(id: string): Promise<IntervalsActivity | "terhapus" | null> {
      try {
        return parseActivity(await request(`/activity/${encodeURIComponent(id)}`, z.unknown()));
      } catch (error) {
        if (error instanceof IntervalsHttpError && error.status === 404) return "terhapus";
        throw error;
      }
    },
    /** Stream yang tidak tersedia menjadi larik kosong (mis. aktivitas manual). */
    async getStreams(id: string): Promise<IntervalsStreams> {
      const raw = await request(`/activity/${encodeURIComponent(id)}/streams.json`, z.array(streamSchema), { types: "time,heartrate,velocity_smooth" }).catch((error: unknown) => {
        if (error instanceof IntervalsHttpError && error.status === 404) return [];
        throw error;
      });
      const byType = new Map(raw.map((stream) => [stream.type, stream.data ?? []]));
      return { time: byType.get("time") ?? [], heartrate: byType.get("heartrate") ?? [], velocity_smooth: byType.get("velocity_smooth") ?? [] };
    },
    async listWellness(athleteId: string, oldest: string, newest: string): Promise<IntervalsWellness[]> {
      return request(`/athlete/${encodeURIComponent(athleteId)}/wellness`, z.array(wellnessSchema), { oldest, newest });
    },
    async getRideHrZones(athleteId: string): Promise<{ zones: number[]; maxHr: number | null }> {
      const settings = await request(`/athlete/${encodeURIComponent(athleteId)}/sport-settings/Ride`, rideSettingsSchema);
      return { zones: settings.hr_zones ?? [], maxHr: settings.max_hr ?? null };
    },
    /** FR-DAT-07: 201 = baru, 200 = intervals.icu sudah punya ride ini (V-07, belum diuji pada akun nyata). `0` = pemilik token. */
    async uploadActivity(file: Blob, fileName: string): Promise<string | null> {
      const form = new FormData();
      form.set("file", file, fileName);
      return (await request("/athlete/0/activities", uploadSchema, {}, form)).activities?.[0]?.id ?? null;
    },
    /** Kolom lain (FTP, LTHR, zona power) tidak berubah bila tidak dikirim (V-06, diuji pada akun nyata 2026-12-24). */
    async updateRideHrZones(athleteId: string, { zones, maxHr }: { zones: number[]; maxHr: number }): Promise<void> {
      await request(`/athlete/${encodeURIComponent(athleteId)}/sport-settings/Ride`, rideSettingsSchema, { recalcHrZones: "false" }, { max_hr: maxHr, hr_zones: zones });
    },
  };
}
