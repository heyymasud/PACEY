import { pageTitle } from "@/shared/i18n-rsc";
import { MonthlyReportView } from "./MonthlyReportView";

export const monthlyReportMetadata = pageTitle("Rapor bulan");

export async function MonthlyReportPage({ params }: { params: Promise<{ bulan: string }> }) {
  return <MonthlyReportView month={(await params).bulan} />;
}
