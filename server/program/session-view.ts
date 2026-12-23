// Sesi untuk layar: rentang HR target dari zona intervals.icu, atau perkiraan dari usia (FR-PRG-05, BR-PRG-16).
import type { Selectable, Transaction } from "kysely";
import { z } from "zod";
import { getConfig } from "../config";
import { dateText } from "../db/dates";
import type { DB, Session } from "../db/types";
import { estimateZoneLimits, hrRange } from "../rules/hr-range";
import type { Block } from "../rules/program";

const estimateSchema = z.object({ max_base: z.number(), max_per_year: z.number(), zone_upper_pct: z.array(z.number()).min(5) });

export type Zones = { limits: number[]; estimated: boolean };

export async function readZones(trx: Transaction<DB>, today: string): Promise<Zones> {
  const connection = await trx.selectFrom("connection").select("hr_zones").executeTakeFirst();
  if (connection?.hr_zones && connection.hr_zones.length > 0) return { limits: connection.hr_zones, estimated: false };
  const estimate = estimateSchema.parse(await getConfig("hr.estimate"));
  const profile = await trx.selectFrom("profile").select("birth_year").executeTakeFirst();
  return { limits: profile?.birth_year ? estimateZoneLimits(Number(today.slice(0, 4)) - profile.birth_year, estimate) : [], estimated: true };
}

export const selectSessions = (trx: Transaction<DB>) => trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "duration_min", "zone_target", "blocks", "status", "explanation", "ride_time"]);

type SessionRow = Pick<Selectable<Session>, "id" | "kind" | "duration_min" | "zone_target" | "blocks" | "status" | "explanation" | "ride_time"> & { date: string };

export const toSessionView = (row: SessionRow, zones: Zones) => ({
  id: row.id, date: row.date, kind: row.kind, durationMin: row.duration_min, blocks: row.blocks as unknown as Block[], zoneTarget: row.zone_target,
  hrRange: hrRange(row.zone_target, zones.limits), status: row.status, explanation: row.explanation,
  /** Jam khusus dari usulan cuaca yang disetujui. */
  rideTime: row.ride_time?.slice(0, 5) ?? null,
});
export type SessionView = ReturnType<typeof toSessionView>;
