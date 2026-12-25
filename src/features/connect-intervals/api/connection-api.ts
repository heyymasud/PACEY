import { apiFetch } from "@/shared/api";

export type ConnectionCheck = { status: "belum" | "terhubung" | "terputus"; lastActivityAt: string | null; deviceName: string | null };

export const OAUTH_START_PATH = "/api/oauth/intervals/start";
export const connectWithApiKey = (athleteId: string, apiKey: string) => apiFetch<unknown>("/api/connection/api-key", { method: "POST", body: { athleteId, apiKey } });
export const checkConnection = () => apiFetch<ConnectionCheck>("/api/connection/check", { method: "POST" });
export const disconnectIntervals = () => apiFetch<{ revoked: boolean }>("/api/connection/disconnect", { method: "POST" });
