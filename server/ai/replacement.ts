// AI memilih pengganti sesi dari pilihan yang boleh; mesin aturan yang menentukan sah tidaknya (FR-PRG-07, BR-PRG-14; arsitektur § 3.4).
import { z } from "zod";
import { findSentenceProblem } from "../rules/chat-guard";
import type { PlacedSession, ReplaceReason, Replacement } from "../rules/session-change";
import { checkReplacement, easy, isLighter, rest } from "../rules/session-change";
import { SESSION_LIBRARY } from "../rules/program";
import type { GenerateJson } from "./client";
import { describeStyle, type Voice } from "./voice";

const draftSchema = z.object({ kind: z.enum(["istirahat", "pemulihan", "endurance", "ride_panjang"]), durationMin: z.number(), explanation: z.string().trim().min(1).max(200) });

export const buildReplacementSystem = (voice: Voice) => `Kamu pelatih sepeda PACEY untuk pesepeda pemula di Indonesia. Pengguna minta satu sesinya diganti. Pilih satu pengganti dari "pilihan", lalu tulis alasannya.

- "durationMin": kelipatan 5, di dalam batas pilihan itu, dan lebih singkat dari sesi asli kecuali jenisnya lebih ringan. Istirahat = 0.
- alasan "capek": utamakan pulih. alasan "waktu": tetap latihan, tetapi jauh lebih singkat.
- "explanation": satu kalimat, ${describeStyle(voice)}. Tanpa angka, tanpa membahas makanan, obat, atau penyakit, dan tanpa menyuruh mengejar di hari lain.

Jawab hanya dengan JSON: {"kind": string, "durationMin": number, "explanation": string}`;

/** null = jawaban AI tidak lolos aturan. Galat AI diteruskan ke pemanggil. */
export async function draftReplacement(session: Pick<PlacedSession, "kind" | "durationMin">, reason: Exclude<ReplaceReason, "nyeri">, { userId, voice, signal, generate }: { userId: string; voice: Voice; signal: AbortSignal; generate: GenerateJson }): Promise<Replacement | null> {
  const options = draftSchema.shape.kind.options.map((kind) => ({ jenis: kind, menit_min: SESSION_LIBRARY[kind].min, menit_maks: Math.min(SESSION_LIBRARY[kind].max, session.durationMin) })).filter((option) => option.menit_maks >= option.menit_min);
  const { kind, durationMin, explanation } = await generate({ task: "chat", userId, system: buildReplacementSystem(voice), user: JSON.stringify({ sesi: { jenis: session.kind, menit: session.durationMin }, alasan: reason, pilihan: options }), schema: draftSchema, signal });
  const to = kind === "istirahat" ? rest(explanation) : easy(kind, durationMin, explanation);
  const isValid = durationMin % 5 === 0 && checkReplacement(session, to).length === 0 && isLighter(session, to) && !/\d/.test(explanation) && findSentenceProblem(explanation, []) === null;
  return isValid ? to : null;
}
