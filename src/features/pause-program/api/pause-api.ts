import { apiFetch } from "@/shared/api";

export type PauseReason = "sakit" | "cedera" | "lainnya";

export const pauseProgram = (reason: PauseReason) => apiFetch<unknown>("/api/pause", { method: "POST", body: { reason } });
export const resumeProgram = () => apiFetch<unknown>("/api/pause/resume", { method: "POST" });
