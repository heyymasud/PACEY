import { enqueueForUser, JOBS } from "@server/jobs";
import { getWebBoss } from "@server/jobs/web";
import { loadSettings, saveSection, SECTIONS } from "@server/profile";
import { saveOnboardingStep } from "@server/profile/onboarding";
import { SCREENING_QUESTIONS, SCREENING_VERSION } from "@server/rules/screening";
import { confirmDoctorClearance, submitScreening } from "@server/screening";
import { z } from "zod";
import { apiError, withSession } from "./handler";

export const settingsGET = withSession(async (userId) => Response.json(await loadSettings(userId)));

export const settingsPUT = withSession(async (userId, request) => {
  const section = z.enum(SECTIONS).safeParse(new URL(request.url).pathname.split("/").at(-1));
  if (!section.success) return apiError(404, "NOT_FOUND", "Bagian pengaturan tidak ada.");
  return Response.json(await saveSection(section.data, userId, await request.json()));
});

const stepSchema = z.object({ step: z.number().int().positive(), data: z.unknown() });

export const onboardingStepPUT = withSession(async (userId, request) => {
  const { step, data } = stepSchema.parse(await request.json());
  return Response.json(await saveOnboardingStep(userId, step, data));
});

const screeningSchema = z.object({
  version: z.literal(SCREENING_VERSION),
  answers: z.strictObject(Object.fromEntries(SCREENING_QUESTIONS.map((q) => [q, z.boolean()])) as Record<(typeof SCREENING_QUESTIONS)[number], z.ZodBoolean>),
});

export const screeningPOST = withSession(async (userId, request) => {
  const { answers } = screeningSchema.parse(await request.json());
  return Response.json({ result: await submitScreening(userId, answers) });
});

const clearanceSchema = z.object({ confirm: z.literal(true) });

export const doctorClearancePOST = withSession(async (userId, request) => {
  clearanceSchema.parse(await request.json());
  await confirmDoctorClearance(userId);
  await enqueueForUser(await getWebBoss(), JOBS.weeklyPlan, userId, `izin-dokter:${Date.now()}`, { replan: true }); // sisa minggu disusun ulang (arsitektur § 6.3)
  return Response.json({ locked: null });
});
