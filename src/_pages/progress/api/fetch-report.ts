import { apiFetch } from "@/shared/api";
import type { WeeklyReport } from "../model/types";

export const fetchReport = (weekStart: string) => apiFetch<WeeklyReport>(`/api/reports/weekly/${encodeURIComponent(weekStart)}`);
