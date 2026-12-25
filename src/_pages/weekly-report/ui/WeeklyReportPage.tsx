import { WeeklyReportView } from "./WeeklyReportView";
import { pageTitle } from "@/shared/i18n-rsc";

export const weeklyReportMetadata = pageTitle("Laporan minggu");

export async function WeeklyReportPage({ params }: { params: Promise<{ weekStart: string }> }) {
  return <WeeklyReportView weekStart={(await params).weekStart} />;
}
