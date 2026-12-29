import { apiFetch } from "@/shared/api";
import type { HeavyCause, Insight, Rpe } from "../model/types";

const path = (id: string) => `/api/insights/${encodeURIComponent(id)}`;
export const fetchInsight = (id: string) => apiFetch<Insight>(path(id));
/** Jawabannya isi layar terbaru, termasuk label yang dihitung ulang. */
export const saveRpe = (id: string, rpe: Rpe) => apiFetch<Insight>(`${path(id)}/rpe`, { method: "POST", body: { rpe } });
export const saveCause = (id: string, cause: HeavyCause) => apiFetch<Insight>(`${path(id)}/cause`, { method: "POST", body: { cause } });
export const saveRideBike = (id: string, bikeId: string) => apiFetch<Insight>(`${path(id)}/bike`, { method: "POST", body: { bikeId } });
