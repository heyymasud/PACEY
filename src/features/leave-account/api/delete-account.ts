import { apiFetch } from "@/shared/api";

export const CONFIRM_WORD = "HAPUS";
export const deleteAccount = () => apiFetch<unknown>("/api/account", { method: "DELETE", body: { confirm: CONFIRM_WORD } });
