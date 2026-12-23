import type { Feeling, Illness } from "@/entities/training-day";
import { apiFetch } from "@/shared/api";

export const saveCheckin = (checkin: { feeling: Feeling; illness: Illness | null }) => apiFetch<unknown>("/api/checkin", { method: "POST", body: checkin });

export const overrideSafety = (alertId: string) => apiFetch<unknown>(`/api/safety/alerts/${alertId}/override`, { method: "POST" });

export const requestSync = () => apiFetch<{ queued: true }>("/api/sync", { method: "POST" });
