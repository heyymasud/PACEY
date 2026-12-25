// Geser & ganti sesi oleh pengguna (BR-PRG-07, BR-PRG-14; arsitektur § 6.3). Fungsi murni.
import { t } from "../i18n";
import { STEP_MIN } from "./program-constraints";
import { type PlannedSession, type RuleId, SESSION_LIBRARY, type SessionKind, type Violation } from "./program-validate";

/** Sesi aktif di sekitar minggu itu, termasuk hari terakhir minggu lalu dan hari pertama minggu depan. */
export type PlacedSession = { id: string; date: string; kind: SessionKind; durationMin: number };
export const REPLACE_REASONS = ["capek", "waktu", "nyeri"] as const;
export type ReplaceReason = (typeof REPLACE_REASONS)[number];
export type Replacement = Pick<PlannedSession, "kind" | "durationMin" | "zoneTarget" | "blocks"> & { explanation: string };

const DAY_MS = 86_400_000;
/** "Waktunya sempit": durasi dipangkas ke bagian ini. */
const SHORT_SHARE = 0.6;

export const isHard = (kind: SessionKind) => SESSION_LIBRARY[kind].category === "berat";

function hasConsecutiveHardDays(sessions: PlacedSession[]): boolean {
  const days = new Set(sessions.filter(({ kind }) => isHard(kind)).map(({ date }) => Date.parse(date) / DAY_MS));
  return [...days].some((day) => days.has(day + 1));
}

/** Pelanggaran bila susunan `after` dipakai. Jadwal (BR-PRG-09) tidak diperiksa: hari yang dipilih pengguna lebih baru daripada jadwal umumnya (BR-PRG-07). */
export function checkPlacement(after: PlacedSession[]): Violation[] {
  return hasConsecutiveHardDays(after) ? [{ rule: "BR-PRG-02", message: t("Jadinya dua sesi berat berurutan. Beri minimal satu hari santai atau istirahat di antaranya.") }] : [];
}

export const rest = (explanation: string): Replacement => ({ kind: "istirahat", durationMin: 0, zoneTarget: null, blocks: [], explanation });
export const easy = (kind: "pemulihan" | "endurance" | "ride_panjang", durationMin: number, explanation: string): Replacement => ({ kind, durationMin, zoneTarget: SESSION_LIBRARY[kind].zone, blocks: [], explanation });

/** Versi santai yang lebih singkat; sesi yang sudah paling singkat menjadi istirahat. */
export function shorten({ kind, durationMin }: Pick<PlacedSession, "kind" | "durationMin">, share: number, explanation: string, toStep = Math.round): Replacement {
  const recovery = SESSION_LIBRARY.pemulihan;
  const short = toStep((durationMin * share) / STEP_MIN) * STEP_MIN;
  if (kind === "ride_panjang" && short >= SESSION_LIBRARY.ride_panjang.min) return easy("ride_panjang", short, explanation);
  if (short >= SESSION_LIBRARY.endurance.min) return easy("endurance", Math.min(short, SESSION_LIBRARY.endurance.max), explanation);
  if (durationMin > recovery.min) return easy("pemulihan", Math.min(recovery.max, Math.max(recovery.min, short)), explanation);
  return rest(t("Sesi ini sudah yang paling singkat. Istirahat saja, tidak perlu dikejar."));
}

/** Usulan pengganti; selalu lebih ringan dari sesi asli. */
export function proposeReplacement({ kind, durationMin }: Pick<PlacedSession, "kind" | "durationMin">, reason: ReplaceReason): Replacement {
  if (reason === "nyeri") return rest(t("Istirahat dulu supaya nyerinya tidak bertambah. Kalau tidak membaik, periksa ke dokter."));
  const recovery = SESSION_LIBRARY.pemulihan;
  if (reason === "capek") {
    if (kind === "pemulihan") return rest(t("Badanmu minta jeda. Istirahat penuh hari ini."));
    return easy("pemulihan", Math.min(recovery.max, durationMin), t("Kayuh pelan saja supaya badan pulih. Tidak perlu dikejar di hari lain."));
  }
  return shorten({ kind, durationMin }, SHORT_SHARE, t("Versi singkat supaya tetap muat di waktumu."));
}

const EFFORT: SessionKind[] = ["istirahat", "pemulihan", "endurance", "ride_panjang", "tempo", "interval"];
/** Benar-benar lebih ringan: lebih singkat, atau jenisnya lebih santai. */
export const isLighter = (original: Pick<PlacedSession, "kind" | "durationMin">, to: Pick<PlacedSession, "kind" | "durationMin">) => to.durationMin < original.durationMin || EFFORT.indexOf(to.kind) < EFFORT.indexOf(original.kind);

/** BR-PRG-14: pengganti sesuai pustaka dan tidak lebih berat. Tanggalnya tetap dan tidak pernah berat, jadi penempatannya tidak bisa menjadi lebih buruk. */
export function checkReplacement(original: Pick<PlacedSession, "durationMin">, { kind, durationMin, zoneTarget, blocks }: Replacement): Violation[] {
  const spec = SESSION_LIBRARY[kind];
  const fits = durationMin >= spec.min && durationMin <= spec.max && durationMin <= original.durationMin && zoneTarget === spec.zone && blocks.length === 0 && spec.category !== "berat";
  return fits ? [] : [{ rule: "FR-PRG-02", message: t("Usulan ini tidak lebih ringan dari sesi aslinya.") }];
}

export const violatedRules = (violations: Violation[]): RuleId[] => [...new Set(violations.map(({ rule }) => rule))];
