import { apiFetch } from "@/shared/api";
import type { ReplaceCard, ReplaceReason, SessionDetail } from "../model/types";

export const fetchSession = (id: string) => apiFetch<SessionDetail>(`/api/sessions/${encodeURIComponent(id)}`);
export const requestReplacement = (id: string, reason: ReplaceReason) => apiFetch<{ card: ReplaceCard }>(`/api/sessions/${id}/replace`, { method: "POST", body: { reason } });
