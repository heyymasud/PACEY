// AI menulis kalimat ulasan ride; label dan angka tetap dari mesin aturan (arsitektur § 3.4; FR-INS-02, AC-INS-06, BR-FUE-03).
import { z } from "zod";
import { logger } from "../logger";
import type { InsightFacts } from "../rules/insight";
import { AiInvalidOutputError, type GenerateJson } from "./client";
import { findInsightProblems, type InsightDraft } from "./insight-check";
import { buildInsightPrompt, INSIGHT_SYSTEM_PROMPT } from "./insight-prompt";

const MAX_ATTEMPTS = 2;
const text = z.string().trim().min(1).max(400);
const draftSchema = z.object({
  label: z.enum(["sesuai", "sebagian", "belum_sesuai"]).nullable(),
  assessment: text,
  good: text,
  improve: text,
  comparison: text.nullable(),
});

/** Desimal Indonesia: "21.3" → "21,3". */
const toComma = (value: string) => value.replace(/(\d)\.(\d)/g, "$1,$2");

export type InsightDraftOptions = { userId: string | null; signal: AbortSignal; generate: GenerateJson };

/** Ulasan yang lolos pemeriksaan, atau null setelah dua kali gagal. AiUnavailableError diteruskan ke pemanggil. */
export async function draftInsight(facts: InsightFacts, { userId, signal, generate }: InsightDraftOptions): Promise<InsightDraft | null> {
  const base = buildInsightPrompt(facts);
  let feedback = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let problems: string[];
    try {
      const draft = await generate({ task: "insight", userId, system: INSIGHT_SYSTEM_PROMPT, user: base + feedback, schema: draftSchema, signal });
      problems = findInsightProblems(draft, facts);
      if (problems.length === 0) return { label: draft.label, assessment: toComma(draft.assessment), good: toComma(draft.good), improve: toComma(draft.improve), comparison: draft.comparison && toComma(draft.comparison) };
    } catch (error) {
      if (!(error instanceof AiInvalidOutputError)) throw error;
      problems = [error.message];
    }
    logger.warn({ userId, attempt, problems }, "draf insight AI ditolak");
    feedback = `\n\nJawaban sebelumnya ditolak. Perbaiki: ${problems.join("; ")}`;
  }
  return null;
}
