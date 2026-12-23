import { loadWeeklyReport } from "@server/program/report";
import { completeOnboarding } from "@server/program/onboarding";
import { z } from "zod";
import { apiError, withSession } from "./handler";

export const onboardingCompletePOST = withSession(async (userId) => Response.json({ status: await completeOnboarding(userId) }));

export const weeklyReportGET = withSession(async (userId, request) => {
  const weekStart = z.iso.date().parse(new URL(request.url).pathname.split("/").at(-1));
  const report = await loadWeeklyReport(userId, weekStart);
  return report ? Response.json(report) : apiError(404, "NOT_FOUND", "Laporan minggu itu belum ada.");
});
