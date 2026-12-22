import { randomBytes } from "node:crypto";
import { ROUTES } from "@/shared/config";
import { requireEnv } from "@server/db";
import { needsHistory } from "@server/intervals/connection";
import { authorizeUrl, connectWithOAuthCode, isOAuthConfigured } from "@server/intervals/oauth";
import { getWebBoss } from "@server/jobs/web";
import { logger } from "@server/logger";
import { enqueueImport } from "@server/sync";
import { cookies } from "next/headers";
import { apiError, withSession } from "./handler";

const STATE_COOKIE = "intervals_oauth_state";
const STATE_MAX_AGE_S = 600;

export const oauthStartGET = withSession(async () => {
  if (!isOAuthConfigured()) return apiError(503, "OAUTH_NOT_CONFIGURED", "Koneksi OAuth intervals.icu belum tersedia.");
  const state = randomBytes(32).toString("base64url");
  (await cookies()).set(STATE_COOKIE, state, {
    httpOnly: true, sameSite: "lax", secure: requireEnv("BETTER_AUTH_URL").startsWith("https:"), maxAge: STATE_MAX_AGE_S, path: "/api/oauth/intervals",
  });
  return Response.redirect(authorizeUrl(state), 302);
});

function redirectToApp(result: "berhasil" | "gagal"): Response {
  return Response.redirect(new URL(`${ROUTES.today}?koneksi=${result}`, requireEnv("BETTER_AUTH_URL")), 302);
}

export const oauthCallbackGET = withSession(async (userId, request) => {
  const query = new URL(request.url).searchParams;
  const jar = await cookies();
  const expected = jar.get(STATE_COOKIE)?.value;
  jar.delete({ name: STATE_COOKIE, path: "/api/oauth/intervals" });
  const code = query.get("code");
  if (!expected || query.get("state") !== expected || !code) return redirectToApp("gagal");
  try {
    await connectWithOAuthCode(userId, code);
    if (await needsHistory(userId)) await enqueueImport(await getWebBoss(), userId);
  } catch (err) {
    logger.error({ err }, "OAuth intervals.icu gagal");
    return redirectToApp("gagal");
  }
  return redirectToApp("berhasil");
});
