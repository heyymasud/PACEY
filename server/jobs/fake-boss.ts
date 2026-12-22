// Pembantu uji: mencatat job yang dikirim tanpa antrean nyata (hanya diimpor *.test.ts).
import type { PgBoss } from "pg-boss";

export type SentJob = { name: string; data: Record<string, unknown>; options: Record<string, unknown> };

export function createFakeBoss(): { boss: PgBoss; sent: SentJob[] } {
  const sent: SentJob[] = [];
  const send = async (name: string, data: Record<string, unknown> = {}, options: Record<string, unknown> = {}) => {
    sent.push({ name, data, options });
    return String(sent.length);
  };
  return { boss: { send } as unknown as PgBoss, sent };
}
