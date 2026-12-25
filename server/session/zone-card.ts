// Kartu usulan zona HR: dibuat setelah ride diproses, ditulis ke intervals.icu hanya setelah pengguna setuju (FR-DAT-06, AC-DAT-04; arsitektur § 3.3g).
import { t } from "../i18n";
import { sql, type Transaction } from "kysely";
import { z } from "zod";
import { isOffroadWrist, isWristSensor } from "../assessment";
import { getNumberConfig } from "../config";
import type { DB } from "../db/types";
import { withConnection } from "../intervals/connection";
import { IntervalsAuthError, IntervalsDeniedError, NotConnectedError } from "../intervals/errors";
import { type HrPeak, type HrSettings, proposeZones } from "../rules/zones";

/** Kartu menyebut batas Zona 2, jadi pengaturan dengan satu zona dilewati. */
const settingsSchema = z.object({ maxHr: z.number(), zones: z.array(z.number()).min(2) });
/** `from` disimpan utuh: nilai lama yang bisa dikembalikan. */
const zonePayloadSchema = z.object({ date: z.iso.date(), from: settingsSchema, to: settingsSchema });

const isSameSettings = (a: HrSettings, b: HrSettings) => a.maxHr === b.maxHr && a.zones.join() === b.zones.join();
const selectZoneCards = (trx: Transaction<DB>) => trx.selectFrom("action_card").select(["id", "payload"]).where("kind", "=", "zona");

type RidePeak = Pick<HrPeak, "maxBpm" | "quality"> & { rideKind: string | null; date: string };

/** Usulan yang sama atau lebih rendah dari yang ditolak atau masih menunggu tidak dibuat lagi: ride yang sama bisa diproses berulang kali. */
export async function proposeZoneCard(trx: Transaction<DB>, userId: string, { rideKind, date, ...peak }: RidePeak, now: Date): Promise<void> {
  const connection = await trx.selectFrom("connection").select(["hr_zones", "max_hr"]).executeTakeFirst();
  const current = settingsSchema.safeParse({ maxHr: connection?.max_hr, zones: connection?.hr_zones });
  if (!current.success) return;
  const isUnreliable = isOffroadWrist(rideKind, await isWristSensor(trx));
  const next = proposeZones({ ...peak, isUnreliable }, current.data, await getNumberConfig("hr.max_new_margin_bpm"));
  if (!next) return;
  const known = await selectZoneCards(trx).where("status", "in", ["pending", "rejected"]).where(sql<number>`(payload->'to'->>'maxHr')::int`, ">=", next.maxHr).limit(1).executeTakeFirst();
  if (known) return;
  await trx.updateTable("action_card").set({ status: "expired" }).where("kind", "=", "zona").where("status", "=", "pending").execute();
  await trx.insertInto("action_card").values({ user_id: userId, kind: "zona", payload: JSON.stringify({ date, from: current.data, to: next }), created_at: now }).execute();
}

/** Usulan yang menunggu keputusan; tidak tampil saat koneksi terputus karena tidak bisa ditulis. */
export async function readZoneCard(trx: Transaction<DB>, oldest: Date) {
  const card = await selectZoneCards(trx).where("status", "=", "pending").where("created_at", ">", oldest)
    .where((eb) => eb.exists(eb.selectFrom("connection").select("user_id").where("status", "=", "terhubung"))).executeTakeFirst();
  if (!card) return null;
  const { date, from, to } = zonePayloadSchema.parse(card.payload);
  const summarize = ({ maxHr, zones }: HrSettings) => ({ maxHr, zone2Max: zones[1] ?? 0 });
  return { id: card.id, date, from: summarize(from), to: summarize(to) };
}

/**
 * Tulis zona ke intervals.icu; null = pengaturannya sudah diubah sejak usulan dibuat, tidak ada yang ditulis.
 * Dipanggil di luar transaksi: jaringan tidak boleh menahan kunci baris. Aman diulang: yang sudah tertulis tidak ditulis lagi.
 */
export async function writeZones(userId: string, rawPayload: unknown): Promise<HrSettings | null> {
  const { from, to } = zonePayloadSchema.parse(rawPayload);
  try {
    return await withConnection(userId, { priority: true }, async ({ client, athleteId }) => {
      const { zones, maxHr } = await client.getRideHrZones(athleteId);
      const current = { zones, maxHr: maxHr ?? 0 };
      if (isSameSettings(current, to)) return to;
      if (!isSameSettings(current, from)) return null;
      await client.updateRideHrZones(athleteId, to).catch((error: unknown) => {
        // 403 saat menulis = izin pengaturan tidak ada, bukan token dicabut: koneksi tidak diputus.
        if (error instanceof IntervalsAuthError && error.status === 403) throw new IntervalsDeniedError(t("intervals.icu tidak mengizinkan PACEY mengubah zona. Ubah sendiri di intervals.icu."));
        throw error;
      });
      return to;
    });
  } catch (error) {
    if (error instanceof IntervalsAuthError || error instanceof NotConnectedError) throw new IntervalsDeniedError(t("Koneksi intervals.icu terputus. Hubungkan lagi di Pengaturan."));
    throw error;
  }
}

export const saveZones = (trx: Transaction<DB>, { zones, maxHr }: HrSettings) => trx.updateTable("connection").set({ hr_zones: zones, max_hr: maxHr }).execute();
