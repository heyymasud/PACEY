import { apiFetch } from "@/shared/api";

/** Jawaban GET /api/metrics/summary; `percent` null = belum ada datanya. */
export type Metrics = {
  since: string | null;
  compliance: { percent: number | null; followed: number; total: number };
  helpful: { percent: number | null; up: number; total: number };
  fitness: { start: number; now: number; days: number; maxRamp: number | null; rampLimit: number } | null;
  unsafe: number;
};

export const fetchMetrics = () => apiFetch<Metrics>("/api/metrics/summary");
