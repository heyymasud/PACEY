// OAuth intervals.icu (V-01): authorize → code → token. Tanpa refresh token.
import { z } from "zod";
import { requireEnv } from "../db";
import { saveConnection } from "./connection";
import { IntervalsHttpError } from "./errors";

const AUTHORIZE_URL = "https://intervals.icu/oauth/authorize";
const TOKEN_URL = "https://intervals.icu/api/oauth/token";
// WRITE sudah mencakup READ (V-01).
const SCOPES = "ACTIVITY:READ,WELLNESS:READ,SETTINGS:WRITE";
const TIMEOUT_MS = 30_000;

const tokenSchema = z.object({ access_token: z.string().min(1), scope: z.string().nullish(), athlete: z.object({ id: z.string() }) });

export function isOAuthConfigured(): boolean {
  return Boolean(process.env.INTERVALS_CLIENT_ID && process.env.INTERVALS_CLIENT_SECRET);
}

function redirectUri(): string {
  return new URL("/api/oauth/intervals/callback", requireEnv("BETTER_AUTH_URL")).toString();
}

export function authorizeUrl(state: string): string {
  const query = new URLSearchParams({ client_id: requireEnv("INTERVALS_CLIENT_ID"), redirect_uri: redirectUri(), scope: SCOPES, state });
  return `${AUTHORIZE_URL}?${query}`;
}

export async function connectWithOAuthCode(userId: string, code: string): Promise<void> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ client_id: requireEnv("INTERVALS_CLIENT_ID"), client_secret: requireEnv("INTERVALS_CLIENT_SECRET"), code }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new IntervalsHttpError(response.status, "/api/oauth/token");
  const token = tokenSchema.parse(await response.json());
  await saveConnection(userId, { method: "oauth", token: token.access_token, athleteId: token.athlete.id, scopes: token.scope?.split(",") ?? [] });
}
