// Misi mingguan: 2 dari program + 1 bonus yang lolos pagar program (FR-GAM-03, BR-GAM-07). Fungsi murni.
import { addDays } from "../time";
import type { WeekFacts } from "./xp";

export type MissionKind = "sesi" | "istirahat" | "ride_panjang" | "checkin" | "rasa_ride" | "jarak";
export type MissionStatus = "aktif" | "selesai" | "gagal" | "dilewati";
export type Mission = { kind: MissionKind; target: number };
export type MissionConfig = { checkin_days: number; km_ratio: number; km_min: number };
export type MissionProgress = { status: MissionStatus; count: number; target: number };
export const BONUS_KINDS: MissionKind[] = ["checkin", "rasa_ride", "jarak"];

type WeekContext = { today: string; /** Kecepatan yang biasanya dicapai; null = belum ada ride. */ usualKmh: number | null; isRecovery: boolean };
const KM_STEP = 5;
const WEEK_MS = 7 * 86_400_000;

/** BR-GAM-07: misi bonus tidak boleh menuntut waktu gowes melebihi sesi terpanjang yang sudah direncanakan, atau menambah tantangan di minggu pemulihan. */
export function isBonusSafe({ kind, target }: Mission, { longestMin }: Pick<WeekFacts, "longestMin">, { usualKmh, isRecovery }: Pick<WeekContext, "usualKmh" | "isRecovery">): boolean {
  if (kind !== "jarak") return kind === "checkin" || kind === "rasa_ride";
  return !isRecovery && usualKmh !== null && (target / usualKmh) * 60 <= longestMin;
}

/** Misi satu minggu; kosong = tidak ada sesi yang direncanakan. */
export function planMissions(week: WeekFacts, context: WeekContext, config: MissionConfig): Mission[] {
  if (week.planned === 0) return [];
  const daysLeft = 7 - Math.max(0, Math.round((Date.parse(context.today) - Date.parse(week.weekStart)) / 86_400_000));
  const km = Math.floor(((week.longestMin / 60) * (context.usualKmh ?? 0) * config.km_ratio) / KM_STEP) * KM_STEP;
  const targets: Partial<Record<MissionKind, number>> = { checkin: Math.min(config.checkin_days, week.checkins.length + daysLeft), rasa_ride: week.planned, jarak: km >= config.km_min ? km : 0 };
  const turn = Math.round(Date.parse(week.weekStart) / WEEK_MS) % BONUS_KINDS.length;
  const bonus = [...BONUS_KINDS.slice(turn), ...BONUS_KINDS.slice(0, turn)].map((kind): Mission => ({ kind, target: targets[kind] ?? 0 })).find((mission) => mission.target > 0 && isBonusSafe(mission, week, context));
  const first: Mission = week.planned > 1 ? { kind: "sesi", target: week.planned - 1 } : { kind: "istirahat", target: week.rests };
  return [first, { kind: "ride_panjang" as const, target: week.longestMin }, ...(bonus ? [bonus] : [])].filter(({ target }) => target > 0);
}

/** Target sekarang: sesi yang diringankan atau dibatalkan karena keselamatan menurunkannya, bukan menggagalkannya. */
function currentTarget({ kind, target }: Mission, week: WeekFacts, plannedLongestMin: number): number {
  if (kind === "checkin") return target;
  if (kind === "istirahat") return Math.min(target, week.rests);
  if (kind === "sesi") return Math.min(target, week.planned > 1 ? week.planned - 1 : week.planned);
  if (kind === "ride_panjang") return Math.min(target, week.longestMin);
  if (kind === "jarak") return Math.floor(target * Math.min(1, week.longestMin / plannedLongestMin));
  return week.planned;
}

/** `missions` = semua misi minggu itu. */
export function trackMission(mission: Mission, missions: Mission[], week: WeekFacts, today: string): MissionProgress {
  const reduced = currentTarget(mission, week, missions.find(({ kind }) => kind === "ride_panjang")?.target ?? week.longestMin);
  if (reduced === 0) return { status: "dilewati", count: 0, target: 0 };
  const target = week.isCut ? mission.target : reduced;
  const isOver = today > addDays(week.weekStart, 6);
  const settle = (count: number, needed: number): MissionProgress => ({ status: count >= needed ? "selesai" : !isOver ? "aktif" : week.isCut ? "dilewati" : "gagal", count: Math.min(count, needed), target: needed });
  switch (mission.kind) {
    case "sesi": return settle(week.done.length, target);
    case "istirahat": return settle(week.restsTaken.length, target);
    case "checkin": return settle(week.checkins.length, target);
    case "jarak": return settle(Math.floor(week.longestRideKm), target);
    case "ride_panjang": return settle(week.done.some(({ minutes, isDurationOk }) => isDurationOk && minutes >= target) ? target : 0, target);
    // Setiap sesi yang dijalani diberi rasa ride; yang terlewat tidak ikut dituntut setelah minggunya selesai.
    case "rasa_ride": return settle(week.done.filter(({ hasFeel }) => hasFeel).length, isOver ? Math.max(1, week.done.length) : target);
  }
}
