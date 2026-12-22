// Webhook intervals.icu (V-02, cookbook resmi): body { secret, events: [{ athlete_id, type, activity }] }.
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { RouteData } from "../jobs";

const bodySchema = z.object({ secret: z.string().optional(), events: z.array(z.unknown()).default([]) });
const analyzedSchema = z.object({ type: z.literal("ACTIVITY_ANALYZED"), athlete_id: z.string(), activity: z.object({ id: z.string() }) });

function isSame(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** null = secret salah. Secret diterima dari body (terdokumentasi) atau header Authorization (kolom di form OAuth app). */
export function parseWebhook(body: unknown, authorization: string | null, secret: string): RouteData[] | null {
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return null;
  if (![parsed.data.secret, authorization].some((value) => value && isSame(value, secret))) return null;
  // Event jenis lain diabaikan; ANALYZED dipilih karena metriknya sudah dihitung.
  return parsed.data.events.flatMap((event) => {
    const analyzed = analyzedSchema.safeParse(event);
    return analyzed.success ? [{ athleteId: analyzed.data.athlete_id, intervalsId: analyzed.data.activity.id }] : [];
  });
}
