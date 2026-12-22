// Menghubungkan intervals.icu dengan API key pribadi (R0) sebelum layar koneksi ada (S2-02).
// Pakai: npm run connect-intervals -- <email akun PACEY> <athlete id, mis. i12345>   (API key diminta tanpa ditampilkan)
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { closeDb, getOwnerPool } from "../server/db";
import { connectWithApiKey, needsHistory } from "../server/intervals/connection";
import { getWebBoss } from "../server/jobs/web";
import { logger } from "../server/logger";
import { enqueueImport } from "../server/sync";

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const prompt = createInterface({ input: process.stdin, output: silent, terminal: true });
  const answer = await prompt.question("");
  prompt.close();
  process.stdout.write("\n");
  return answer.trim();
}

async function main(email: string, athleteId: string): Promise<void> {
  const { rows } = await getOwnerPool().query<{ id: string }>(`select id from "user" where email = $1`, [email.toLowerCase()]);
  const userId = rows[0]?.id;
  if (!userId) throw new Error(`Akun ${email} tidak ada; buat dulu dengan npm run create-owner`);
  const apiKey = await askHidden("API key intervals.icu (tidak ditampilkan): ");
  if (!apiKey) throw new Error("API key kosong");
  await connectWithApiKey(userId, athleteId, apiKey);
  const boss = await getWebBoss();
  const importing = await needsHistory(userId);
  if (importing) await enqueueImport(boss, userId);
  await boss.stop({ graceful: false });
  logger.info({ importing }, "intervals.icu terhubung; worker akan mengimpor riwayat bila belum pernah");
}

const [email, athleteId] = process.argv.slice(2);
if (!email || !athleteId) {
  logger.error("Pakai: npm run connect-intervals -- <email> <athlete id>");
  process.exit(1);
}
main(email, athleteId)
  .then(() => closeDb())
  .catch((error: unknown) => {
    logger.error({ reason: error instanceof Error ? error.message : String(error) }, "gagal menghubungkan intervals.icu");
    process.exit(1);
  });
