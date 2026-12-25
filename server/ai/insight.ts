// AI menulis kalimat ulasan ride; label dan angka tetap dari mesin aturan (arsitektur § 3.4; FR-INS-02, AC-INS-06, BR-FUE-03).
import { z } from "zod";
import { logger } from "../logger";
import { type InsightFacts, templateInsight } from "../rules/insight";
import { AiInvalidOutputError, AiUnavailableError, type GenerateJson } from "./client";
import { findInsightProblems, type InsightDraft, type InsightSections, SECTIONS } from "./insight-check";
import { buildInsightPrompt, buildInsightSystem } from "./insight-prompt";
import type { Voice } from "./voice";

const MAX_ATTEMPTS = 2;
const text = z.string().trim().min(1).max(400);
const draftSchema = z.object({
  label: z.enum(["sesuai", "sebagian", "belum_sesuai"]).nullable(),
  assessment: text,
  good: text,
  improve: text,
});

/** Desimal Indonesia: "21.3" → "21,3". */
const toComma = (value: string, { language }: Voice) => (language === "en" ? value : value.replace(/(\d)\.(\d)/g, "$1,$2"));

export type InsightDraftOptions = { userId: string | null; voice: Voice; signal: AbortSignal; generate: GenerateJson };

/**
 * Ulasan AI, atau null bila tidak ada satu bagian pun yang lolos. Diulang 1× bila ada bagian yang ditolak; yang tetap ditolak
 * diganti kalimat mesin aturan. AiUnavailableError diteruskan hanya bila belum ada bagian yang lolos.
 */
export async function draftInsight(facts: InsightFacts, { userId, voice, signal, generate }: InsightDraftOptions): Promise<InsightDraft | null> {
  const base = buildInsightPrompt(facts);
  const accepted: Partial<InsightSections> = {};
  let feedback = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let problems: string[];
    try {
      const draft = await generate({ task: "insight", userId, system: buildInsightSystem(voice), user: base + feedback, schema: draftSchema, signal });
      const found = findInsightProblems(draft, facts);
      for (const section of SECTIONS) if (found[section].length === 0) accepted[section] = toComma(draft[section], voice);
      problems = SECTIONS.flatMap((section) => found[section].map((problem) => `${section} ("${draft[section]}"): ${problem}`));
      if (problems.length === 0) break;
      logger.warn({ userId, attempt, problems: SECTIONS.flatMap((section) => found[section].map((problem) => `${section}: ${problem}`)) }, "draf insight AI ditolak");
    } catch (error) {
      if (error instanceof AiUnavailableError && Object.keys(accepted).length > 0) break;
      if (!(error instanceof AiInvalidOutputError)) throw error;
      problems = [error.message];
      logger.warn({ userId, attempt, problems }, "draf insight AI ditolak");
    }
    feedback = `\n\nJawaban sebelumnya ditolak. Tulis ulang semua kunci dan perbaiki: ${problems.join("; ")}`;
  }
  if (Object.keys(accepted).length === 0) return null;
  const { assessment, good, improve } = templateInsight(facts);
  return { label: facts.session?.label ?? null, assessment, good, improve, ...accepted };
}
