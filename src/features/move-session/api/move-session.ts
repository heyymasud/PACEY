import { apiFetch } from "@/shared/api";

/** Geser sesi ke hari lain di minggu yang sama (FR-PRG-06). Ditolak server → pesannya siap tampil. */
export const moveSession = (id: string, date: string) => apiFetch(`/api/sessions/${id}/move`, { method: "POST", body: { date } });
