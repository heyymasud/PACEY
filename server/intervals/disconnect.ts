// Putus koneksi (FR-DAT-08, BR-ADM-03): token dihapus di sini dulu, lalu izinnya dicabut di intervals.icu.
import { decrypt } from "../crypto";
import { withUser } from "../db";
import { logger } from "../logger";
import { revokeToken } from "./oauth";

/**
 * false = izin di intervals.icu belum tercabut, jadi pengguna perlu mencabutnya sendiri. Data dan ID atlet tetap: akun intervals.icu lain
 * tidak boleh tersambung ke data ini. Riwayat ditandai belum diimpor supaya jeda selama terputus tertutup saat tersambung lagi.
 */
export async function disconnect(userId: string): Promise<boolean> {
  const old = await withUser(userId, async (trx) => {
    const row = await trx.selectFrom("connection").select(["method", "token_enc"]).forUpdate().executeTakeFirst();
    await trx.updateTable("connection").set({ status: "belum", token_enc: null, scopes: [], poll_fallback: false, history_imported_at: null }).execute();
    return row;
  });
  if (old?.method !== "oauth" || !old.token_enc) return true;
  try {
    await revokeToken(decrypt(old.token_enc));
    return true;
  } catch (err) {
    logger.error({ err, userId }, "izin intervals.icu tidak tercabut");
    return false;
  }
}
