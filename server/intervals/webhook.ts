// Webhook intervals.icu (V-02, cookbook resmi): body { secret, events: [{ athlete_id, type, activity }] }.
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { RouteData } from "../jobs";

const bodySchema = z.object({ secret: z.string().optional(), events: z.array(z.unknown()).default([]) });
const activityEventSchema = z.object({ type: z.enum(["ACTIVITY_UPLOADED", "ACTIVITY_ANALYZED", "ACTIVITY_DELETED"]), athlete_id: z.string(), activity: z.object({ id: z.string() }) });

function isSame(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** null = secret salah. Secret diterima dari body (terdokumentasi) atau header Authorization (kolom di form OAuth app). */
export function parseWebhook(body: unknown, authorization: string | null, secret: string): RouteData[] | null {
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return null;
  if (![parsed.data.secret, authorization].some((value) => value && isSame(value, secret))) return null;
  // Event jenis lain diabaikan. UPLOADED = ride baru, ANALYZED = ride lama dihitung ulang (halaman Manage App); DELETED dikonfirmasi ke API oleh activity.process.
  return parsed.data.events.flatMap((event) => {
    const parsedEvent = activityEventSchema.safeParse(event);
    return parsedEvent.success ? [{ athleteId: parsedEvent.data.athlete_id, intervalsId: parsedEvent.data.activity.id, deleted: parsedEvent.data.type === "ACTIVITY_DELETED" }] : [];
  });
}
