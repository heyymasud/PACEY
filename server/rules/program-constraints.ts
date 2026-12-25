// Pagar program mingguan (arsitektur § 3.3c, BR-PRG-*). Fungsi murni; angka T3 datang dari config_value lewat `config`.
import { type EventConfig, isAfterEventWeek, isPeakWeek, isTaperWeek, taperShare } from "./event";

export type Phase = "kalibrasi" | "fondasi" | "bangun" | "puncak" | "taper";
export type Goal = "performa" | "bugar" | "turun_berat" | "event";

export type ProgramConfig = {
  rampCtlMaxPerWeek: number;
  calibrationHistoryWeeks: number;
  calibrationWeeks: { ada_riwayat: number; tanpa_riwayat: number };
  hardMaxFoundation: number;
  hardMaxBuild: number;
  recoveryWeekLoadRatio: number;
  foundationWeeks: number;
  resumeAfterPause: { max_days: number | null; ratio: number }[];
  loadPerHour: Record<1 | 2 | 3 | 4, number>;
  longRide: { start_min: number; growth_ratio: number };
  event: Pick<EventConfig, "taperVolumeCut" | "peakWeeks" | "miniTaper">;
};

/** `weekday` relatif terhadap Senin minggu ini: −1 = Minggu kemarin, 7 = Senin depan. */
export type WeekEvent = { weekday: number; isMain: boolean; load: number };
/** Event utama terdekat. `offset` = hari dari Senin minggu ini; `baseLoad` = beban minggu sebelum taper dimulai. */
export type MainEvent = { offset: number; taperDays: number; baseLoad: number | null };

export type ProgramInput = {
  /** Hari pertama yang boleh diisi: 0 = Senin; lebih besar untuk minggu parsial onboarding (BR-PRG-16). */
  firstWeekday: number;
  /** Lama riwayat sepeda SEBELUM program pertama; tetap sama sepanjang kalibrasi. */
  historyWeeksAtStart: number;
  /** program_week sebelumnya, urut lama → baru, tanpa minggu jeda (minggu jeda tidak dihitung). */
  pastWeeks: { phase: Phase; cycleNo: number; weekInCycle: number | null }[];
  /** 7 hari, indeks 0 = Senin. */
  schedule: { available: boolean; maxMinutes: number }[];
  longRideWeekday: number | null;
  ctl: number | null;
  previousWeekLoad: number | null;
  longestRecentRideMin: number | null;
  /** Hari sebelum `firstWeekday` berisi sesi berat: hari pertama tidak boleh berat. */
  previousDayHard: boolean;
  /** Yang sudah dijalani di minggu ini (program pertama di tengah minggu, susun ulang): dikurangkan dari batas minggu penuh. */
  done: { hardSessions: number; load: number };
  goals: Goal[];
  locked: boolean;
  paused: boolean;
  /** Diisi hanya untuk minggu pertama setelah jeda (BR-PRG-08). */
  resume: { pauseDays: number; loadBeforePause: number } | null;
  /** Event di minggu ini dan beberapa hari di sekitarnya (BR-EVT-02). */
  events: WeekEvent[];
  mainEvent: MainEvent | null;
  config: ProgramConfig;
};

export type Constraints = {
  phase: Phase;
  cycleNo: number;
  weekInCycle: number | null;
  recoveryWeek: boolean;
  /** Program terkunci (BR-PRG-12) atau dijeda (BR-PRG-08): tidak ada sesi sama sekali. */
  blockedBy: "BR-PRG-12" | "BR-PRG-08" | null;
  firstWeekday: number;
  /** Maks menit per hari, indeks 0 = Senin; 0 = tidak bisa. */
  maxMinutes: number[];
  longRideWeekday: number | null;
  longRideMaxMin: number;
  maxHardSessions: number;
  /** Interval menunggu fondasi selesai. */
  allowsInterval: boolean;
  /** Hari di sekitar event: tanpa sesi berat (BR-EVT-02). */
  easyDays: number[];
  /** Hari event di minggu ini: bukan sesi, jadi tidak disimpan sebagai sesi maupun istirahat. */
  events: Pick<WeekEvent, "weekday" | "isMain">[];
  previousDayHard: boolean;
  maxLoad: number;
  /** Target turun berat (BR-PRG-17): slot sisa diisi Zona 2. Tidak mengubah batas sesi berat. */
  prioritizeZone2: boolean;
  loadPerHour: ProgramConfig["loadPerHour"];
  /** Bahan penjelasan coach: tidak ada hari kosong (EC-PRG-01), ride panjang terpotong jadwal (EC-PRG-02). */
  notes: ("tanpa_hari" | "sisa_minggu_kosong" | "ride_panjang_terbatas")[];
};

const DAYS = [0, 1, 2, 3, 4, 5, 6];
const CYCLE_WEEKS = 4;
const FIRST_HARD_FOUNDATION_WEEK = 3;
/** Durasi disusun dalam kelipatan ini. */
export const STEP_MIN = 5;

type Position = Pick<Constraints, "phase" | "cycleNo" | "weekInCycle">;

const isFoundationDone = ({ pastWeeks, config }: ProgramInput) => pastWeeks.filter((w) => w.phase === "fondasi").length >= config.foundationWeeks;

/** Fase & minggu siklus tanpa event (BR-PRG-04, BR-PRG-11, BR-PRG-16). */
function cyclePhase(input: ProgramInput): Position {
  const { pastWeeks, historyWeeksAtStart, config } = input;
  const last = pastWeeks.at(-1);
  if (!last || last.phase === "kalibrasi") {
    const { ada_riwayat, tanpa_riwayat } = config.calibrationWeeks;
    const needed = historyWeeksAtStart >= config.calibrationHistoryWeeks ? 0 : historyWeeksAtStart > 0 ? ada_riwayat : tanpa_riwayat;
    return pastWeeks.length < needed ? { phase: "kalibrasi", cycleNo: 1, weekInCycle: null } : { phase: "fondasi", cycleNo: 1, weekInCycle: 1 };
  }
  // Event dibatalkan di tengah persiapan: setelah puncak, minggu pemulihannya sudah waktunya; setelah taper, siklus baru.
  if (last.phase === "puncak") return { phase: "bangun", cycleNo: last.cycleNo, weekInCycle: CYCLE_WEEKS };
  const week = last.phase === "taper" ? CYCLE_WEEKS : (last.weekInCycle ?? 0);
  if (week < CYCLE_WEEKS) return { phase: last.phase, cycleNo: last.cycleNo, weekInCycle: week + 1 };
  return { phase: isFoundationDone(input) ? "bangun" : "fondasi", cycleNo: last.cycleNo + 1, weekInCycle: 1 };
}

/** Puncak dan taper dihitung mundur dari event utama dan menggantikan siklus berjalan (BR-EVT-03, FR-EVT-04, FR-EVT-06). Kalibrasi tetap didahulukan. */
function nextPhase(input: ProgramInput): Position {
  const cycle = cyclePhase(input);
  const { mainEvent, pastWeeks, config } = input;
  if (!mainEvent || cycle.phase === "kalibrasi") return cycle;
  const { offset, taperDays } = mainEvent;
  const last = pastWeeks.at(-1);
  // Minggu ke-4 berarti pemulihan, jadi puncak dan taper berhenti di 3.
  const stay = (phase: Phase): Position => ({ phase, cycleNo: last?.cycleNo ?? 1, weekInCycle: last?.phase === phase ? Math.min((last.weekInCycle ?? 0) + 1, CYCLE_WEEKS - 1) : 1 });
  if (isAfterEventWeek(offset)) return { phase: "bangun", cycleNo: last?.cycleNo ?? 1, weekInCycle: CYCLE_WEEKS };
  if (isTaperWeek(offset, taperDays)) return stay("taper");
  // Minggu pemulihan yang jatuh di minggu puncak pertama tetap dijalani.
  if (isPeakWeek(offset, taperDays, config.event.peakWeeks) && isFoundationDone(input) && (cycle.weekInCycle !== CYCLE_WEEKS || last?.phase === "puncak")) return stay("puncak");
  return cycle;
}

function maxHard(phase: Phase, recoveryWeek: boolean, input: ProgramInput): number {
  if (phase === "kalibrasi" || recoveryWeek) return 0; // BR-PRG-01, BR-PRG-04
  if (phase !== "fondasi" && isFoundationDone(input)) return input.config.hardMaxBuild;
  const foundationWeek = input.pastWeeks.filter((w) => w.phase === "fondasi").length + 1;
  return foundationWeek < FIRST_HARD_FOUNDATION_WEEK ? 0 : input.config.hardMaxFoundation;
}

/** BR-EVT-03. ponytail: batasnya per minggu, jadi minggu yang hanya sebagian masuk taper diturunkan sebanding harinya; per hari bila nanti sesi punya batas beban harian. */
function taperCap({ offset, taperDays, baseLoad }: MainEvent, rampCap: number, cut: number): number {
  const before = isTaperWeek(offset, taperDays) ? baseLoad || rampCap : rampCap;
  return before * (1 - cut * taperShare(offset, taperDays));
}

function weekLoadCap(input: ProgramInput, recoveryWeek: boolean): number {
  const { firstWeekday, ctl, previousWeekLoad, resume, done, events, mainEvent, config } = input;
  const growth = 42 * config.rampCtlMaxPerWeek; // BR-PRG-03
  const rampCap = 7 * (ctl ?? 0) + growth;
  const caps = [rampCap];
  // Setelah event, minggu sebelumnya taper: acuannya beban sebelum taper.
  const normalLoad = mainEvent && isAfterEventWeek(mainEvent.offset) ? mainEvent.baseLoad : previousWeekLoad;
  if (recoveryWeek) caps.push((normalLoad || rampCap) * config.recoveryWeekLoadRatio);
  if (mainEvent) caps.push(taperCap(mainEvent, rampCap, config.event.taperVolumeCut));
  if (resume) {
    const step = config.resumeAfterPause.find((s) => s.max_days === null || resume.pauseDays <= s.max_days);
    if (!step) throw new Error("prg.resume_after_pause harus punya baris penutup max_days null");
    caps.push((resume.loadBeforePause || rampCap) * step.ratio);
  }
  const remainingDaysCap = (7 - firstWeekday) * (ctl ?? 0) + growth; // minggu parsial: hanya hari tersisa
  // Event latihan memakai jatah beban minggu itu; event utama sudah diatur oleh taper.
  const eventLoad = events.filter(({ weekday, isMain }) => !isMain && weekday >= firstWeekday && weekday <= 6).reduce((sum, { load }) => sum + load, 0);
  return Math.max(0, Math.min(remainingDaysCap, Math.min(...caps) - done.load) - eventLoad);
}

/** Dua hari sebelum event dan sehari setelahnya ringan; setelah event utama, seluruh sisa minggunya (BR-EVT-02, FR-EVT-06). */
function listEasyDays(events: WeekEvent[], daysBefore: number): number[] {
  return DAYS.filter((day) => events.some(({ weekday, isMain }) => (day < weekday && day >= weekday - daysBefore) || day === weekday + 1 || (isMain && weekday >= 0 && day > weekday)));
}

export function buildConstraints(input: ProgramInput): Constraints {
  const position = nextPhase(input);
  const recoveryWeek = position.weekInCycle === CYCLE_WEEKS;
  const events = input.events.filter(({ weekday }) => weekday >= 0 && weekday <= 6).map(({ weekday, isMain }) => ({ weekday, isMain }));
  const { miniTaper } = input.config.event;
  const easyDays = listEasyDays(input.events, miniTaper.days);
  const maxMinutes = DAYS.map((day) => {
    const slot = input.schedule[day];
    if (day < input.firstWeekday || !slot?.available || events.some(({ weekday }) => weekday === day)) return 0;
    return easyDays.includes(day) ? Math.min(slot.maxMinutes, miniTaper.max_min) : slot.maxMinutes;
  });
  // Event menggantikan ride panjang minggu itu.
  const longRideWeekday = events[0]?.weekday ?? input.longRideWeekday;
  const { start_min, growth_ratio } = input.config.longRide;
  const longTarget = Math.floor(Math.max(start_min, (input.longestRecentRideMin ?? 0) * growth_ratio) / STEP_MIN) * STEP_MIN;
  const longDayMax = longRideWeekday === null ? 0 : (maxMinutes[longRideWeekday] ?? 0);
  const notes: Constraints["notes"] = [];
  if (maxMinutes.every((m) => m === 0)) notes.push(input.schedule.some((day) => day.available && day.maxMinutes > 0) ? "sisa_minggu_kosong" : "tanpa_hari");
  if (longDayMax > 0 && longDayMax < longTarget) notes.push("ride_panjang_terbatas");
  return {
    ...position,
    recoveryWeek,
    blockedBy: input.locked ? "BR-PRG-12" : input.paused ? "BR-PRG-08" : null,
    firstWeekday: input.firstWeekday,
    maxMinutes,
    longRideWeekday,
    longRideMaxMin: longTarget,
    // Event dihitung sebagai ride berat (BR-EVT-02).
    maxHardSessions: Math.max(0, maxHard(position.phase, recoveryWeek, input) - input.done.hardSessions - events.length),
    allowsInterval: position.phase !== "kalibrasi" && position.phase !== "fondasi" && isFoundationDone(input),
    easyDays,
    events,
    previousDayHard: input.previousDayHard,
    maxLoad: weekLoadCap(input, recoveryWeek),
    prioritizeZone2: input.goals.includes("turun_berat"),
    loadPerHour: input.config.loadPerHour,
    notes,
  };
}
