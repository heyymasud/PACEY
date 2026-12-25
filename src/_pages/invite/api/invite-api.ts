import { apiFetch } from "@/shared/api";

const inviteUrl = (code: string) => `/api/invites/${encodeURIComponent(code)}`;
export const checkInvite = (code: string) => apiFetch<{ open: boolean }>(inviteUrl(code));
export const acceptInvite = (code: string, body: { email: string; password: string }) => apiFetch<unknown>(`${inviteUrl(code)}/accept`, { method: "POST", body });
