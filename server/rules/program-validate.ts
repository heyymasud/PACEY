// Pustaka sesi & validasi minggu (FR-PRG-02, BR-PRG-14).
import type { Constraints, ProgramConfig } from "./program-constraints";

export const SESSION_KINDS = ["istirahat", "pemulihan", "endurance", "ride_panjang", "tempo", "interval"] as const;
export type SessionKind = (typeof SESSION_KINDS)[number];
export type Block = { minutes: number; zone: 3 | 4 };
export type PlannedSession = { weekday: number; kind: SessionKind; durationMin: number; zoneTarget: number | null; blocks: Block[] };
export type RuleId = "BR-PRG-01" | "BR-PRG-02" | "BR-PRG-03" | "BR-PRG-08" | "BR-PRG-09" | "BR-PRG-10" | "BR-PRG-12" | "BR-PRG-16" | "BR-SAF-01" | "BR-SAF-04" | "BR-EVT-02" | "FR-PRG-02";
export type Violation = { rule: RuleId; message: string };

/** Pustaka sesi (PRD § 8.3, FR-PRG-02). Ride panjang dibatasi `longRideMaxMin`, bukan `max`. */
export const SESSION_LIBRARY: Record<SessionKind, { category: "istirahat" | "santai" | "berat"; zone: number | null; min: number; max: number }> = {
  istirahat: { category: "istirahat", zone: null, min: 0, max: 0 },
  pemulihan: { category: "santai", zone: 1, min: 30, max: 45 },
  endurance: { category: "santai", zone: 2, min: 45, max: 90 },
  ride_panjang: { category: "santai", zone: 2, min: 45, max: 600 },
  tempo: { category: "berat", zone: 3, min: 45, max: 90 },
  interval: { category: "berat", zone: 4, min: 45, max: 90 },
};
const DAYS = [0, 1, 2, 3, 4, 5, 6];
/** Sesi berat = pemanasan + blok + pendinginan; blok Zona 4 pendek (PRD § 8.3). */
const MAX_BLOCK_SHARE = 0.5;
const MAX_INTERVAL_BLOCK_MIN = 8;
export const MAX_RIDES_PER_WEEK = 6; // istirahat muncul tiap minggu (PRD § 8.3)
const LOAD_TOLERANCE = 1e-6; // pembulatan pecahan

const isHard = (kind: SessionKind) => SESSION_LIBRARY[kind].category === "berat";
const isRide = (session: PlannedSession) => session.kind !== "istirahat";

export function estimateLoad(session: Pick<PlannedSession, "durationMin" | "zoneTarget" | "blocks">, loadPerHour: ProgramConfig["loadPerHour"]): number {
  const blockMin = session.blocks.reduce((sum, block) => sum + block.minutes, 0);
  const blockLoad = session.blocks.reduce((sum, block) => sum + block.minutes * loadPerHour[block.zone], 0);
  return (blockLoad + (session.durationMin - blockMin) * loadPerHour[session.zoneTarget === 1 ? 1 : 2]) / 60;
}

function checkSession(session: PlannedSession, c: Constraints): Violation[] {
  const found: Violation[] = [];
  const spec = SESSION_LIBRARY[session.kind];
  const maxDuration = session.kind === "ride_panjang" ? c.longRideMaxMin : spec.max;
  const blockMin = session.blocks.reduce((sum, b) => sum + b.minutes, 0);
  const blocksOk = spec.category === "berat"
    ? session.blocks.length > 0 && session.blocks.every((b) => b.minutes > 0 && b.zone === spec.zone) && blockMin <= session.durationMin * MAX_BLOCK_SHARE
      && (session.kind !== "interval" || session.blocks.every((b) => b.minutes <= MAX_INTERVAL_BLOCK_MIN))
    : session.blocks.length === 0;
  if (!Number.isInteger(session.durationMin) || session.durationMin < spec.min || session.durationMin > maxDuration || session.zoneTarget !== spec.zone || !blocksOk) {
    found.push({ rule: "FR-PRG-02", message: `Durasi, zona, atau blok tidak sesuai jenis sesi ${session.kind} (durasi ${spec.min}-${maxDuration} menit)` });
  }
  if (session.kind === "interval" && !c.allowsInterval) found.push({ rule: "FR-PRG-02", message: "Interval hanya setelah fondasi selesai" });
  if (!isRide(session)) return found;
  if (session.weekday < c.firstWeekday) found.push({ rule: "BR-PRG-16", message: "Sesi sebelum hari pertama program" });
  if (session.durationMin > (c.maxMinutes[session.weekday] ?? 0)) found.push({ rule: "BR-PRG-09", message: `Hari weekday ${session.weekday} tidak bisa atau durasinya melebihi maksimal ${c.maxMinutes[session.weekday] ?? 0} menit` });
  if (spec.category === "berat" && c.easyDays.includes(session.weekday)) found.push({ rule: "BR-EVT-02", message: "Hari di sekitar event harus santai" });
  if (session.kind === "ride_panjang" && c.longRideWeekday !== null && session.weekday !== c.longRideWeekday) {
    found.push({ rule: "BR-PRG-10", message: "Ride panjang di luar hari pilihan" });
  }
  return found;
}

/** Daftar pelanggaran; kosong = lolos. Dipakai untuk keluaran AI maupun fallback (BR-PRG-14). */
export function validateWeek(draft: PlannedSession[], c: Constraints): Violation[] {
  const rides = draft.filter(isRide);
  if (c.blockedBy) return rides.length > 0 ? [{ rule: c.blockedBy, message: "Program terkunci atau dijeda" }] : [];

  const found = draft.flatMap((session) => checkSession(session, c));
  const hardDays = rides.filter((s) => isHard(s.kind)).map((s) => s.weekday);
  const zone2Count = rides.filter((s) => s.zoneTarget === 2).length;
  if (new Set(draft.map((s) => s.weekday)).size !== draft.length || draft.some((s) => !DAYS.includes(s.weekday))) {
    found.push({ rule: "FR-PRG-02", message: "Satu hari hanya boleh berisi satu sesi, Senin sampai Minggu" });
  }
  if (rides.length > MAX_RIDES_PER_WEEK) found.push({ rule: "FR-PRG-02", message: "Tidak ada hari istirahat" });
  if (rides.filter((s) => s.kind === "ride_panjang").length > 1) found.push({ rule: "BR-PRG-10", message: "Ride panjang lebih dari satu" });
  if (hardDays.length > c.maxHardSessions) found.push({ rule: "BR-PRG-01", message: `Sesi berat maksimal ${c.maxHardSessions}` });
  if (hardDays.length > 0 && zone2Count <= hardDays.length) found.push({ rule: "BR-PRG-01", message: "Sesi Zona 2 harus lebih banyak dari sesi berat" });
  if (hardDays.some((day) => hardDays.includes(day + 1)) || (c.previousDayHard && hardDays.includes(c.firstWeekday))) {
    found.push({ rule: "BR-PRG-02", message: "Dua sesi berat berurutan" });
  }
  if (rides.reduce((sum, s) => sum + estimateLoad(s, c.loadPerHour), 0) > c.maxLoad + LOAD_TOLERANCE) {
    found.push({ rule: "BR-PRG-03", message: "Beban minggu melebihi batas kenaikan" });
  }
  return found;
}
