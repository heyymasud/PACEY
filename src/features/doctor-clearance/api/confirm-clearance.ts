import { apiFetch } from "@/shared/api";

export const confirmClearance = () => apiFetch<unknown>("/api/safety/doctor-clearance", { method: "POST", body: { confirm: true } });
