import { apiFetch } from "@/shared/api";

export type AccountStatus = "aktif" | "nonaktif" | "dihapus";
export type AdminUser = { id: string; email: string; joinedAt: string; status: AccountStatus; isAdmin: boolean };

export const fetchUsers = async () => (await apiFetch<{ users: AdminUser[] }>("/api/admin/users")).users;
export const createInvite = async () => (await apiFetch<{ url: string }>("/api/admin/invites", { method: "POST" })).url;
export const setUserStatus = (id: string, status: "aktif" | "nonaktif") => apiFetch<unknown>(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
