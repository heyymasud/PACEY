import type { WeekDay } from "@/entities/training-day";

/** Jawaban GET /api/reports/weekly/:weekStart. */
export type WeeklyReport = {
  weekStart: string;
  /** Sesi minggu itu, Senin sampai Minggu; kosong bila tanpa rencana. */
  days: WeekDay[];
  content: { plannedSessions: number; plannedMin: number; rides: number; minutes: number; review: string; nextWeek: string; overrides?: number };
};
