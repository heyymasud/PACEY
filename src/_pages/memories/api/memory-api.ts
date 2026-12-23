import { apiFetch } from "@/shared/api";

export type MemoryCategory = "cedera" | "preferensi" | "jadwal" | "event" | "sepeda_perangkat" | "ringkasan";
export type Memory = { id: string; category: MemoryCategory; content: string; updatedAt: string };

export const fetchMemories = () => apiFetch<{ memories: Memory[] }>("/api/memories");
export const correctMemory = (id: string, content: string) => apiFetch(`/api/memories/${id}`, { method: "PATCH", body: { content } });
export const deleteMemory = (id: string) => apiFetch(`/api/memories/${id}`, { method: "DELETE" });
