// Usulan pengganti sesi: dipilih AI atau mesin aturan, selalu divalidasi, dan baru berlaku setelah disetujui (FR-PRG-07, BR-PRG-14; arsitektur § 6.3).
import { sql, type Transaction } from "kysely";
import type { z } from "zod";
import { AiInvalidOutputError, AiUnavailableError, type GenerateJson, generateJson } from "../ai/client";
import { draftReplacement } from "../ai/replacement";
import { readVoice } from "../ai/voice";
import { withUser } from "../db";
import type { DB } from "../db/types";
import { logger } from "../logger";
import { checkReplacement, proposeReplacement, type ReplaceReason, type Replacement } from "../rules/session-change";
import { insertCard, replacePayloadSchema } from "./cards";
import { assertChangeable, lockForChange, oldestValidCard, readContext } from "./context";
import { RuleViolationError } from "./errors";

/** Pengguna menunggu di layar: lewat dari ini dipakai pengganti dari mesin aturan. */
const AI_TIMEOUT_MS = 8_000;

export type ReplaceCard = { id: string; kind: "ganti"; payload: z.infer<typeof replacePayloadSchema> };

export async function readPendingCard(trx: Transaction<DB>, sessionId: string, now: Date): Promise<ReplaceCard | null> {
  const card = await trx.selectFrom("action_card").select(["id", "payload"]).where("kind", "=", "ganti").where("status", "=", "pending").where(sql`payload->>'sessionId'`, "=", sessionId)
    .where("created_at", ">", await oldestValidCard(now)).orderBy("id", "desc").limit(1).executeTakeFirst();
  return card ? { id: card.id, kind: "ganti", payload: replacePayloadSchema.parse(card.payload) } : null;
}

async function readChangeable(trx: Transaction<DB>, sessionId: string, now: Date) {
  await lockForChange(trx);
  const context = await readContext(trx, sessionId, now);
  assertChangeable(context);
  return context.session;
}

/** Simpan usulan yang lolos aturan. `choose` menerima sesi seperti adanya sekarang. */
export async function proposeCard(trx: Transaction<DB>, userId: string, sessionId: string, choose: (session: { kind: ReplaceCard["payload"]["from"]["kind"]; durationMin: number }) => Replacement, now: Date): Promise<ReplaceCard> {
  const session = await readChangeable(trx, sessionId, now);
  const { kind, durationMin, date } = session;
  const to = choose({ kind, durationMin });
  const violations = checkReplacement(session, to);
  if (violations.length > 0) throw new RuleViolationError(violations);
  const payload = { sessionId, from: { kind, durationMin, date }, to };
  return { id: await insertCard(trx, userId, { kind: "ganti", payload }, now), kind: "ganti", payload };
}

/** Tombol "Ganti sesi". Nyeri selalu istirahat tanpa AI (BR-SAF-06). Panggilan AI di luar transaksi, supaya baris atlet tidak terkunci selama menunggu. */
export async function requestReplacement(userId: string, sessionId: string, reason: ReplaceReason, now = new Date(), generate: GenerateJson = generateJson): Promise<ReplaceCard> {
  const { before, voice } = await withUser(userId, async (trx) => ({ before: await readChangeable(trx, sessionId, now), voice: await readVoice(trx) }));
  const draft = reason === "nyeri" ? null : await draftReplacement(before, reason, { userId, voice, signal: AbortSignal.timeout(AI_TIMEOUT_MS), generate }).catch((error: unknown) => {
    if (!(error instanceof AiUnavailableError || error instanceof AiInvalidOutputError)) throw error;
    logger.warn({ userId, reason: error.message }, "AI pengganti sesi tidak tersedia, memakai mesin aturan");
    return null;
  });
  return withUser(userId, (trx) => proposeCard(trx, userId, sessionId, (session) => (draft && session.kind === before.kind && session.durationMin === before.durationMin ? draft : proposeReplacement(session, reason)), now));
}
