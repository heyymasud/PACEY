// Geser & ganti sesi oleh pengguna (BR-PRG-07, BR-PRG-14; arsitektur § 6.3). Fungsi murni.
import { type PlannedSession, type RuleId, SESSION_LIBRARY, type SessionKind, type Violation } from "./program-validate";

/** Sesi aktif di sekitar minggu itu, termasuk hari terakhir minggu lalu dan hari pertama minggu depan. */
export type PlacedSession = { id: string; date: string; kind: SessionKind; durationMin: number };
export const REPLACE_REASONS = ["capek", "waktu", "nyeri"] as const;
export type ReplaceReason = (typeof REPLACE_REASONS)[number];
export type Replacement = Pick<PlannedSession, "kind" | "durationMin" | "zoneTarget" | "blocks"> & { explanation: string };

const DAY_MS = 86_400_000;
const STEP_MIN = 5;
/** "Waktunya sempit": durasi dipangkas ke bagian ini. */
const SHORT_SHARE = 0.6;

const isHard = (kind: SessionKind) => SESSION_LIBRARY[kind].category === "berat";

function hasConsecutiveHardDays(sessions: PlacedSession[]): boolean {
  const days = new Set(sessions.filter(({ kind }) => isHard(kind)).map(({ date }) => Date.parse(date) / DAY_MS));
  return [...days].some((day) => days.has(day + 1));
}

/** Pelanggaran bila susunan `after` dipakai. Jadwal (BR-PRG-09) tidak diperiksa: hari yang dipilih pengguna lebih baru daripada jadwal umumnya (BR-PRG-07). */
export function checkPlacement(after: PlacedSession[]): Violation[] {
  return hasConsecutiveHardDays(after) ? [{ rule: "BR-PRG-02", message: "Jadinya dua sesi berat berurutan. Beri minimal satu hari santai atau istirahat di antaranya." }] : [];
}

const rest = (explanation: string): Replacement => ({ kind: "istirahat", durationMin: 0, zoneTarget: null, blocks: [], explanation });
const easy = (kind: "pemulihan" | "endurance" | "ride_panjang", durationMin: number, explanation: string): Replacement => ({ kind, durationMin, zoneTarget: SESSION_LIBRARY[kind].zone, blocks: [], explanation });

/** Usulan pengganti; selalu lebih ringan dari sesi asli. */
export function proposeReplacement({ kind, durationMin }: Pick<PlacedSession, "kind" | "durationMin">, reason: ReplaceReason): Replacement {
  if (reason === "nyeri") return rest("Istirahat dulu supaya nyerinya tidak bertambah. Kalau tidak membaik, periksa ke dokter.");
  const recovery = SESSION_LIBRARY.pemulihan;
  if (reason === "capek") {
    if (kind === "pemulihan") return rest("Badanmu minta jeda. Istirahat penuh hari ini.");
    return easy("pemulihan", Math.min(recovery.max, durationMin), "Kayuh pelan saja supaya badan pulih. Tidak perlu dikejar di hari lain.");
  }
  const short = Math.round((durationMin * SHORT_SHARE) / STEP_MIN) * STEP_MIN;
  const explanation = "Versi singkat supaya tetap muat di waktumu.";
  if (kind === "ride_panjang" && short >= SESSION_LIBRARY.ride_panjang.min) return easy("ride_panjang", short, explanation);
  if (short >= SESSION_LIBRARY.endurance.min) return easy("endurance", short, explanation);
  if (durationMin > recovery.min) return easy("pemulihan", Math.max(recovery.min, short), explanation);
  return rest("Sesi ini sudah yang paling singkat. Istirahat saja, tidak perlu dikejar.");
}

/** BR-PRG-14: pengganti sesuai pustaka dan tidak lebih berat. Tanggalnya tetap dan tidak pernah berat, jadi penempatannya tidak bisa menjadi lebih buruk. */
export function checkReplacement(original: Pick<PlacedSession, "durationMin">, { kind, durationMin, zoneTarget, blocks }: Replacement): Violation[] {
  const spec = SESSION_LIBRARY[kind];
  const fits = durationMin >= spec.min && durationMin <= spec.max && durationMin <= original.durationMin && zoneTarget === spec.zone && blocks.length === 0 && spec.category !== "berat";
  return fits ? [] : [{ rule: "FR-PRG-02", message: "Usulan ini tidak lebih ringan dari sesi aslinya." }];
}

export const violatedRules = (violations: Violation[]): RuleId[] => [...new Set(violations.map(({ rule }) => rule))];
