import { apiFetch } from "@/shared/api";
import type { ReplaceCard, ReplaceReason, SessionDetail } from "../model/types";

export const fetchSession = (id: string) => apiFetch<SessionDetail>(`/api/sessions/${encodeURIComponent(id)}`);
export const moveSession = (id: string, date: string) => apiFetch(`/api/sessions/${id}/move`, { method: "POST", body: { date } });
export const requestReplacement = (id: string, reason: ReplaceReason) => apiFetch<{ card: ReplaceCard }>(`/api/sessions/${id}/replace`, { method: "POST", body: { reason } });
