import { parseWebhook } from "@server/intervals/webhook";
import { ROUTE } from "@server/jobs";
import { getWebBoss } from "@server/jobs/web";
import { apiError } from "./handler";

/** Tanpa sesi: keaslian dari secret. Balas segera; pemetaan pengguna dikerjakan worker (arsitektur § 8.1). */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env.INTERVALS_WEBHOOK_SECRET;
  if (!secret) return apiError(503, "WEBHOOK_NOT_CONFIGURED", "Webhook belum dikonfigurasi.");
  const body: unknown = await request.json().catch(() => null);
  const activities = parseWebhook(body, request.headers.get("authorization"), secret);
  if (!activities) return apiError(401, "BAD_SECRET", "Webhook ditolak.");
  if (activities.length > 0) {
    const boss = await getWebBoss();
    for (const activity of activities) await boss.send(ROUTE, activity);
  }
  return Response.json({ ok: true });
}
