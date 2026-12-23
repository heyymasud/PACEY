import { apiFetch } from "@/shared/api";
import type { Insight, Rpe } from "../model/types";

const path = (id: string) => `/api/insights/${encodeURIComponent(id)}`;
export const fetchInsight = (id: string) => apiFetch<Insight>(path(id));
/** Jawabannya isi layar terbaru, termasuk label yang dihitung ulang. */
export const saveRpe = (id: string, rpe: Rpe) => apiFetch<Insight>(`${path(id)}/rpe`, { method: "POST", body: { rpe } });
