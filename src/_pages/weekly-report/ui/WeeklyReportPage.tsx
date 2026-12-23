import { WeeklyReportView } from "./WeeklyReportView";

export const weeklyReportMetadata = { title: "Laporan minggu — PACEY" };

export async function WeeklyReportPage({ params }: { params: Promise<{ weekStart: string }> }) {
  return <WeeklyReportView weekStart={(await params).weekStart} />;
}
