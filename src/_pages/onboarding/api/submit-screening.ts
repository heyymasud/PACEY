import { apiFetch } from "@/shared/api";
import { SCREENING_VERSION } from "../config/questions";

export type ScreeningResult = "aman" | "berisiko";

export const submitScreening = (answers: Record<string, boolean>) =>
  apiFetch<{ result: ScreeningResult }>("/api/screening", { method: "POST", body: { version: SCREENING_VERSION, answers } });
