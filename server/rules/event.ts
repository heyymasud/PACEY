// Persiapan event: perkiraan lama dan beban, taper, dan cek kesiapan (FR-EVT-02, BR-EVT-03, BR-EVT-04; arsitektur § 3.3i). Fungsi murni.
import type { ProgramConfig } from "./program-constraints";

export const EVENT_KINDS = ["gran_fondo", "fun_ride", "lomba_road", "mtb", "touring"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export type EventConfig = {
  taperDaysByCtl: { below: number | null; days: number }[];
  taperVolumeCut: number;
  peakWeeks: number;
  weeklyLoadRatio: number;
  pace: { road_kmh: number; mtb_kmh: number; climb_m_per_h: number };
  miniTaper: { days: number; max_min: number };
  pacingShare: number;
  carbLoad: { standar: { above_min: number; extra_portions: number }; terlatih: { above_min: number; g_per_kg: [number, number]; hours: [number, number] } };
};

export type EventCourse = { kind: EventKind; distanceKm: number; elevationM: number | null };
type PaceInput = { usualKmh: number | null; loadPerHour: ProgramConfig["loadPerHour"]; config: Pick<EventConfig, "pace"> };

/** Tiap 4 minggu, satu minggu pemulihan tidak menaikkan kebugaran (BR-PRG-04). */
const CYCLE_WEEKS = 4;
const MAX_WEEKS = 104;
const KM_STEP = 5;
const MIN_KM = 10;

/** Perkiraan jam per km rute itu, termasuk tanjakannya. */
function hoursPerKm({ kind, distanceKm, elevationM }: EventCourse, { usualKmh, config: { pace } }: PaceInput): number {
  return 1 / (usualKmh ?? (kind === "mtb" ? pace.mtb_kmh : pace.road_kmh)) + (elevationM ?? 0) / distanceKm / pace.climb_m_per_h;
}

const loadRate = (kind: EventKind, loadPerHour: ProgramConfig["loadPerHour"]) => loadPerHour[kind === "lomba_road" ? 3 : 2];

export function estimateEvent(course: EventCourse, input: PaceInput): { minutes: number; load: number } {
  const hours = course.distanceKm * hoursPerKm(course, input);
  return { minutes: Math.round(hours * 60), load: Math.round(hours * loadRate(course.kind, input.loadPerHour)) };
}

/** BR-EVT-03. CTL tidak diketahui dianggap pemula. */
export function taperDaysFor(ctl: number | null, steps: EventConfig["taperDaysByCtl"]): number {
  const step = steps.find(({ below }) => below === null || (ctl ?? 0) < below);
  if (!step) throw new Error("evt.taper_days_by_ctl harus punya baris penutup below null");
  return step.days;
}

/** Minggu yang benar-benar menaikkan kebugaran. */
const buildWeeks = (weeks: number) => weeks - Math.floor(weeks / CYCLE_WEEKS);

export type Readiness =
  | { status: "tidak_diketahui"; neededCtl: number }
  | { status: "cukup"; ctl: number; neededCtl: number }
  /** `shorterKm` null = tidak ada jarak yang masuk akal; `daysNeeded` = hari dari sekarang sampai tanggal paling cepat yang realistis. */
  | { status: "terlalu_singkat"; ctl: number; neededCtl: number; shorterKm: number | null; daysNeeded: number | null };

/** BR-EVT-04: realistis bila kebugaran yang dibutuhkan tercapai sebelum taper dengan kenaikan maksimum BR-PRG-03. */
export function assessReadiness(course: EventCourse, { daysUntil, ctl, rampCtlMaxPerWeek, ...input }: PaceInput & { daysUntil: number; ctl: number | null; rampCtlMaxPerWeek: number; config: EventConfig }): Readiness {
  const { taperDaysByCtl, weeklyLoadRatio } = input.config;
  const neededCtl = Math.ceil((estimateEvent(course, input).load * weeklyLoadRatio) / 7);
  if (ctl === null) return { status: "tidak_diketahui", neededCtl };
  const taperDays = taperDaysFor(ctl, taperDaysByCtl);
  const reachable = ctl + rampCtlMaxPerWeek * buildWeeks(Math.max(0, Math.floor((daysUntil - taperDays) / 7)));
  const shown = { ctl: Math.round(ctl), neededCtl };
  if (neededCtl <= reachable) return { status: "cukup", ...shown };
  const km = Math.floor((reachable * 7) / weeklyLoadRatio / loadRate(course.kind, input.loadPerHour) / hoursPerKm(course, input) / KM_STEP) * KM_STEP;
  const weeks = Array.from({ length: MAX_WEEKS }, (_, i) => i).find((week) => ctl + rampCtlMaxPerWeek * buildWeeks(week) >= neededCtl);
  return { status: "terlalu_singkat", ...shown, shorterKm: km >= MIN_KM && km < course.distanceKm ? km : null, daysNeeded: weeks === undefined ? null : weeks * 7 + taperDays };
}

// Letak satu minggu terhadap event utama. `offset` = hari dari Senin minggu itu ke hari event; negatif = event sudah lewat.
const DAYS = [0, 1, 2, 3, 4, 5, 6];
const TAPER_WEEK_DAYS = 4;

/** Bagian minggu yang masuk taper. Di minggu event, hari H dan sisa minggunya ikut dihitung. */
export const taperShare = (offset: number, taperDays: number): number => (offset < 0 ? 0 : DAYS.filter((day) => day >= offset - taperDays).length / 7);
export const isTaperWeek = (offset: number, taperDays: number): boolean => offset >= 0 && (offset < 7 || taperShare(offset, taperDays) >= TAPER_WEEK_DAYS / 7);
export const isPeakWeek = (offset: number, taperDays: number, peakWeeks: number): boolean =>
  offset >= 7 && !isTaperWeek(offset, taperDays) && Array.from({ length: peakWeeks }, (_, i) => offset - 7 * (i + 1)).some((later) => isTaperWeek(later, taperDays));
/** FR-EVT-06: minggu kalender setelah event. */
export const isAfterEventWeek = (offset: number): boolean => offset < 0 && offset >= -7;
/** Berapa minggu lalu taper dimulai; 0 = minggu ini atau belum. */
export function weeksSinceTaperStart(offset: number, taperDays: number): number {
  let weeks = 0;
  while (isTaperWeek(offset + 7 * (weeks + 1), taperDays)) weeks++;
  return weeks;
}

export type RoadStage = { stage: "puncak" | "taper" | "event" | "pemulihan"; from: number };

/** Garis waktu untuk layar: hari relatif terhadap event (0 = hari H). */
export function listRoad(taperDays: number, peakWeeks: number): RoadStage[] {
  return [{ stage: "puncak", from: -taperDays - peakWeeks * 7 }, { stage: "taper", from: -taperDays }, { stage: "event", from: 0 }, { stage: "pemulihan", from: 1 }];
}

/** Rentang tanggal (relatif hari H) yang programnya dipengaruhi event itu. */
export const affectedDays = (isMain: boolean, taperDays: number, miniTaperDays: number) => (isMain ? { from: -Math.max(taperDays, miniTaperDays), until: 7 } : { from: -miniTaperDays, until: 1 });
