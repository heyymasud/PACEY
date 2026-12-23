// Pagar program mingguan (arsitektur § 3.3c, BR-PRG-*). Fungsi murni; angka T3 datang dari config_value lewat `config`.
export type Phase = "kalibrasi" | "fondasi" | "bangun"; // puncak & taper: R1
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
};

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

/** Fase & minggu siklus (BR-PRG-04, BR-PRG-11, BR-PRG-16). */
function nextPhase({ pastWeeks, historyWeeksAtStart, config }: ProgramInput): Pick<Constraints, "phase" | "cycleNo" | "weekInCycle"> {
  const last = pastWeeks.at(-1);
  if (!last || last.phase === "kalibrasi") {
    const { ada_riwayat, tanpa_riwayat } = config.calibrationWeeks;
    const needed = historyWeeksAtStart >= config.calibrationHistoryWeeks ? 0 : historyWeeksAtStart > 0 ? ada_riwayat : tanpa_riwayat;
    return pastWeeks.length < needed ? { phase: "kalibrasi", cycleNo: 1, weekInCycle: null } : { phase: "fondasi", cycleNo: 1, weekInCycle: 1 };
  }
  const week = last.weekInCycle ?? 0;
  if (week < CYCLE_WEEKS) return { phase: last.phase, cycleNo: last.cycleNo, weekInCycle: week + 1 };
  const foundationDone = pastWeeks.filter((w) => w.phase === "fondasi").length >= config.foundationWeeks;
  return { phase: foundationDone ? "bangun" : "fondasi", cycleNo: last.cycleNo + 1, weekInCycle: 1 };
}

function maxHard(phase: Phase, recoveryWeek: boolean, input: ProgramInput): number {
  if (phase === "kalibrasi" || recoveryWeek) return 0; // BR-PRG-01, BR-PRG-04
  if (phase === "bangun") return input.config.hardMaxBuild;
  const foundationWeek = input.pastWeeks.filter((w) => w.phase === "fondasi").length + 1;
  return foundationWeek < FIRST_HARD_FOUNDATION_WEEK ? 0 : input.config.hardMaxFoundation;
}

function weekLoadCap({ firstWeekday, ctl, previousWeekLoad, resume, done, config }: ProgramInput, recoveryWeek: boolean): number {
  const growth = 42 * config.rampCtlMaxPerWeek; // BR-PRG-03
  const rampCap = 7 * (ctl ?? 0) + growth;
  const caps = [rampCap];
  if (recoveryWeek) caps.push((previousWeekLoad || rampCap) * config.recoveryWeekLoadRatio);
  if (resume) {
    const step = config.resumeAfterPause.find((s) => s.max_days === null || resume.pauseDays <= s.max_days);
    if (!step) throw new Error("prg.resume_after_pause harus punya baris penutup max_days null");
    caps.push((resume.loadBeforePause || rampCap) * step.ratio);
  }
  const remainingDaysCap = (7 - firstWeekday) * (ctl ?? 0) + growth; // minggu parsial: hanya hari tersisa
  return Math.max(0, Math.min(remainingDaysCap, Math.min(...caps) - done.load));
}

export function buildConstraints(input: ProgramInput): Constraints {
  const position = nextPhase(input);
  const recoveryWeek = position.weekInCycle === CYCLE_WEEKS;
  const maxMinutes = DAYS.map((day) => {
    const slot = input.schedule[day];
    return day >= input.firstWeekday && slot?.available ? slot.maxMinutes : 0;
  });
  const { start_min, growth_ratio } = input.config.longRide;
  const longTarget = Math.floor(Math.max(start_min, (input.longestRecentRideMin ?? 0) * growth_ratio) / STEP_MIN) * STEP_MIN;
  const longDayMax = input.longRideWeekday === null ? 0 : (maxMinutes[input.longRideWeekday] ?? 0);
  const notes: Constraints["notes"] = [];
  if (maxMinutes.every((m) => m === 0)) notes.push(input.schedule.some((day) => day.available && day.maxMinutes > 0) ? "sisa_minggu_kosong" : "tanpa_hari");
  if (longDayMax > 0 && longDayMax < longTarget) notes.push("ride_panjang_terbatas");
  return {
    ...position,
    recoveryWeek,
    blockedBy: input.locked ? "BR-PRG-12" : input.paused ? "BR-PRG-08" : null,
    firstWeekday: input.firstWeekday,
    maxMinutes,
    longRideWeekday: input.longRideWeekday,
    longRideMaxMin: longTarget,
    maxHardSessions: Math.max(0, maxHard(position.phase, recoveryWeek, input) - input.done.hardSessions),
    previousDayHard: input.previousDayHard,
    maxLoad: weekLoadCap(input, recoveryWeek),
    prioritizeZone2: input.goals.includes("turun_berat"),
    loadPerHour: input.config.loadPerHour,
    notes,
  };
}
