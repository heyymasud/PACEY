// Koneksi intervals.icu per pengguna: simpan token terenkripsi, pakai, tandai terputus (FR-ONB-03, EC-DAT-01, NFR-SEC-01).
import { t } from "../i18n";
import pg from "pg";
import { decrypt, encrypt } from "../crypto";
import { withUser } from "../db";
import { createIntervalsClient, type IntervalsAuth, type IntervalsClient } from "./client";
import { AthleteConflictError, IntervalsAuthError, NotConnectedError } from "./errors";

const UNIQUE_VIOLATION = "23505";

export type ConnectedClient = { client: IntervalsClient; athleteId: string };

/** Simpan koneksi. Akun intervals.icu yang sudah terpasang tidak boleh diganti akun lain: datanya akan tercampur. */
export async function saveConnection(userId: string, input: IntervalsAuth & { athleteId: string; scopes?: string[] }): Promise<void> {
  try {
    await withUser(userId, async (trx) => {
      const existing = await trx.selectFrom("connection").select(["intervals_athlete_id", "connected_at"]).forUpdate().executeTakeFirst();
      if (existing?.intervals_athlete_id && existing.intervals_athlete_id !== input.athleteId) throw new AthleteConflictError();
      const values = {
        method: input.method,
        intervals_athlete_id: input.athleteId,
        token_enc: encrypt(input.token),
        scopes: input.scopes ?? [],
        status: "terhubung",
        poll_fallback: false,
        connected_at: existing?.connected_at ?? new Date(),
      };
      await trx.insertInto("connection").values({ user_id: userId, ...values }).onConflict((oc) => oc.column("user_id").doUpdateSet(values)).execute();
    });
  } catch (error) {
    if (error instanceof pg.DatabaseError && error.code === UNIQUE_VIOLATION) throw new AthleteConflictError();
    throw error;
  }
}

/**
 * Impor riwayat dikosongkan: rekonsiliasi hanya melihat 7 hari, jadi jeda panjang ditutup impor ulang (NFR-REL-01).
 * Hanya token yang ditolak yang ditandai: token baru yang disimpan sementara job lama berjalan tidak ikut terputus.
 */
async function markDisconnected(userId: string, rejectedToken: Buffer): Promise<void> {
  await withUser(userId, async (trx) => {
    const changed = await trx.updateTable("connection").set({ status: "terputus", history_imported_at: null }).where("status", "=", "terhubung").where("token_enc", "=", rejectedToken).returning("user_id").executeTakeFirst();
    if (!changed) return;
    await trx.insertInto("notification").values({
      user_id: userId,
      kind: "koneksi",
      title: t("Koneksi intervals.icu terputus"),
      body: t("PACEY tidak bisa mengambil ride baru. Hubungkan lagi intervals.icu; data lamamu tetap ada."),
      url: "/pengaturan",
    }).execute();
  });
}

/** Jalankan fn dengan client milik pengguna. 401/403 → status `terputus` + pengingat, lalu error diteruskan. */
export async function withConnection<T>(userId: string, options: { priority?: boolean; includeDisconnected?: boolean }, fn: (connected: ConnectedClient) => Promise<T>): Promise<T> {
  const row = await withUser(userId, (trx) => trx.selectFrom("connection").select(["method", "token_enc", "intervals_athlete_id", "status"]).executeTakeFirst());
  const usable = row?.status === "terhubung" || (options.includeDisconnected && row?.status === "terputus");
  if (!usable || !row?.token_enc || !row.intervals_athlete_id) throw new NotConnectedError();
  const client = createIntervalsClient(userId, { method: row.method === "oauth" ? "oauth" : "api_key", token: decrypt(row.token_enc) }, options);
  try {
    return await fn({ client, athleteId: row.intervals_athlete_id });
  } catch (error) {
    if (error instanceof IntervalsAuthError) await markDisconnected(userId, row.token_enc);
    throw error;
  }
}

/** API key pribadi (R0): diuji dengan 1 request sebelum disimpan. */
export async function connectWithApiKey(userId: string, athleteId: string, apiKey: string): Promise<void> {
  const auth: IntervalsAuth = { method: "api_key", token: apiKey };
  const verifiedId = await createIntervalsClient(userId, auth).getAthleteId(athleteId);
  await saveConnection(userId, { ...auth, athleteId: verifiedId });
}

export type ConnectionCheck = { status: "belum" | "terhubung" | "terputus"; lastActivityAt: string | null; deviceName: string | null };

export async function needsHistory(userId: string): Promise<boolean> {
  const row = await withUser(userId, (trx) => trx.selectFrom("connection").select("history_imported_at").where("status", "=", "terhubung").executeTakeFirst());
  return row !== undefined && row.history_imported_at === null;
}

/** Tombol "cek koneksi" (FR-ONB-03): uji token sekaligus tampilkan aktivitas terakhir. */
export async function checkConnection(userId: string): Promise<ConnectionCheck> {
  const none = { lastActivityAt: null, deviceName: null };
  try {
    return await withConnection(userId, { includeDisconnected: true }, async ({ client, athleteId }) => {
      const oldest = new Date(Date.now() - 365 * 86_400_000).toISOString().slice(0, 10);
      const activities = await client.listActivities(athleteId, oldest, 5);
      const last = activities.reduce<(typeof activities)[number] | undefined>((a, b) => (a && a.start_date >= b.start_date ? a : b), undefined);
      await withUser(userId, (trx) => trx.updateTable("connection").set({ status: "terhubung" }).execute());
      return { status: "terhubung", lastActivityAt: last?.start_date ?? null, deviceName: last?.device_name ?? null };
    });
  } catch (error) {
    if (error instanceof IntervalsAuthError) return { status: "terputus", ...none };
    if (error instanceof NotConnectedError) return { status: "belum", ...none };
    throw error;
  }
}
