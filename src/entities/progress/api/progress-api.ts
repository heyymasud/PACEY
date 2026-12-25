import { apiFetch } from "@/shared/api";
import type { Gender, MonthReport, Progress } from "../model/types";

export const fetchProgress = () => apiFetch<Progress>("/api/progress");
export const fetchMonthReport = (month: string) => apiFetch<MonthReport>(`/api/progress/${encodeURIComponent(month)}`);
export const saveProgressChoice = (choice: { gender: Gender } | { seenTier: number }) => apiFetch<typeof choice>("/api/progress", { method: "PATCH", body: choice });
