import { apiFetch } from "@/shared/api";

export type Decision = { status: "accepted"; sessionId: string | null } | { status: "rejected" | "invalid" };

export const decideCard = (cardId: string, decision: "accept" | "reject") => apiFetch<Decision>(`/api/action-cards/${cardId}/decide`, { method: "POST", body: { decision } });
