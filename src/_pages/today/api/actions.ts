import type { Feeling } from "@/entities/training-day";
import { apiFetch } from "@/shared/api";

export const saveCheckin = (feeling: Feeling) => apiFetch<{ feeling: Feeling }>("/api/checkin", { method: "POST", body: { feeling } });

export const requestSync = () => apiFetch<{ queued: true }>("/api/sync", { method: "POST" });
