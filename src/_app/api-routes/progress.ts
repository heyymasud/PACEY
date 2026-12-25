import { loadMonthReport, loadProgress, monthSchema, progressPatchSchema, saveProgressChoice } from "@server/progress/view";
import { apiError, withSession } from "./handler";

export const progressGET = withSession(async (userId) => Response.json(await loadProgress(userId), { headers: { "cache-control": "no-store" } }));

export const progressPATCH = withSession(async (userId, request) => {
  const patch = progressPatchSchema.parse(await request.json());
  await saveProgressChoice(userId, patch);
  return Response.json(patch);
});

export const monthReportGET = withSession(async (userId, request) => {
  const month = monthSchema.safeParse(new URL(request.url).pathname.split("/").at(-1));
  const report = month.success ? await loadMonthReport(userId, month.data) : null;
  return report ? Response.json(report) : apiError(404, "NOT_FOUND", "Belum ada rapor untuk bulan itu.");
});
