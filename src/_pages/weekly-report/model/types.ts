/** Jawaban GET /api/reports/weekly/:weekStart. */
export type WeeklyReport = {
  weekStart: string;
  content: { plannedSessions: number; plannedMin: number; rides: number; minutes: number; review: string; nextWeek: string; overrides?: number };
};
