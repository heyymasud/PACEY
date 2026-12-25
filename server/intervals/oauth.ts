// OAuth intervals.icu (V-01): authorize → code → token. Tanpa refresh token.
import { z } from "zod";
import { requireEnv } from "../db";
import { USER_AGENT } from "./client";
import { saveConnection } from "./connection";
import { IntervalsHttpError } from "./errors";

const AUTHORIZE_URL = "https://intervals.icu/oauth/authorize";
const TOKEN_URL = "https://intervals.icu/api/oauth/token";
const REVOKE_URL = "https://intervals.icu/api/v1/disconnect-app";
// WRITE sudah mencakup READ (V-01).
const UPLOAD_SCOPE = "ACTIVITY:WRITE";
/** Yang wajib ada. Izin unggah boleh ditolak: ride tetap terbaca, hanya tidak bisa mengunggah (keputusan pemilik 2026-12-25). */
const REQUIRED_SCOPES = ["ACTIVITY:READ", "WELLNESS:READ", "SETTINGS:WRITE"];
const SCOPES = [...REQUIRED_SCOPES, UPLOAD_SCOPE];
const isGranted = (granted: string[], scope: string) => granted.includes(scope) || granted.includes(scope.replace(":READ", ":WRITE"));

/** API key pribadi berhak penuh; OAuth hanya bila izinnya diberikan (koneksi sebelum R1 belum punya). */
export const canUpload = ({ method, scopes }: { method: string | null; scopes: string[] }): boolean => method !== "oauth" || scopes.includes(UPLOAD_SCOPE);
const TIMEOUT_MS = 30_000;
/** Pengguna menunggu jawabannya di layar. */
const REVOKE_TIMEOUT_MS = 10_000;

const tokenSchema = z.object({ access_token: z.string().min(1), scope: z.string().nullish(), athlete: z.object({ id: z.string() }) });

export function isOAuthConfigured(): boolean {
  return Boolean(process.env.INTERVALS_CLIENT_ID && process.env.INTERVALS_CLIENT_SECRET);
}

/** Banyak pengguna wajib lewat OAuth (PRD C1); API key pribadi hanya untuk admin selama OAuth belum dipasang. */
export const canUseApiKey = (isAdmin: boolean) => isAdmin && !isOAuthConfigured();

function redirectUri(): string {
  return new URL("/api/oauth/intervals/callback", requireEnv("BETTER_AUTH_URL")).toString();
}

export function authorizeUrl(state: string): string {
  const query = new URLSearchParams({ client_id: requireEnv("INTERVALS_CLIENT_ID"), redirect_uri: redirectUri(), scope: SCOPES.join(","), state });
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
  const granted = token.scope?.split(/[\s,]+/);
  // Izin sebagian akan ditolak 403 di tengah impor, jadi ditolak di sini sebelum disimpan.
  const missing = granted ? REQUIRED_SCOPES.filter((scope) => !isGranted(granted, scope)) : [];
  if (missing.length > 0) throw new Error(`Izin intervals.icu kurang: ${missing.join(", ")}`);
  await saveConnection(userId, { method: "oauth", token: token.access_token, athleteId: token.athlete.id, scopes: granted ?? [] });
}

/** Cabut izin PACEY untuk pemilik token ini. 401 = sudah tidak berlaku. */
export async function revokeToken(token: string): Promise<void> {
  const response = await fetch(REVOKE_URL, { method: "DELETE", headers: { authorization: `Bearer ${token}`, "user-agent": USER_AGENT }, signal: AbortSignal.timeout(REVOKE_TIMEOUT_MS) });
  if (!response.ok && response.status !== 401) throw new IntervalsHttpError(response.status, "/disconnect-app");
}
