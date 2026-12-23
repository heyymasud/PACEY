// Sinyal kelelahan & sakit → level peringatan hari ini (BR-SAF-01/02/05; arsitektur § 3.3d). Fungsi murni, tidak pernah dari AI.
import { addDays } from "../time";

export type FatigueSignal = "kesegaran" | "hr_istirahat" | "tidur" | "ride_berat";
/** `sakit`/`pilek` = check-in; `mulai_ringan` = sudah bebas gejala, belum menyelesaikan ride pertama. */
export type Signal = FatigueSignal | "sakit" | "pilek" | "mulai_ringan";
export type SafetyLevel = "kuning" | "oranye";
/** hanya_santai = pilek: sesi santai tidak dipersingkat. */
export type SafetyAction = "istirahat" | "ringankan" | "hanya_santai";
export type BodyDay = { date: string; sleepH: number | null; restingHr: number | null; illness: "berat" | "pilek" | null };
export type PastAlert = { date: string; level: string; signals: string[] };

export type SafetyConfig = {
  formPctMin: number;
  baselineDays: number;
  baselineMinDays: number;
  consecutiveDays: number;
  rhrDeltaBpm: number;
  sleepMinH: number;
  persistDays: number;
  seeDoctorAfterDays: number;
  symptomFreeDays: number;
  /** Paling lama "mulai ringan" bila belum ada ride setelah sakit. */
  easingMaxDays: number;
};

export type SafetyInput = {
  date: string;
  /** Hari ini dan hari-hari sebelumnya; hari tanpa data boleh tidak ada. */
  days: BodyDay[];
  /** null = CTL 0 atau belum ada (BR-DAT-03). */
  formPct: number | null;
  /** Rasa ride "sangat berat" di sesi santai kemarin; null = rasa ride-nya belum diisi. */
  easyRideVeryHard: Reading;
  /** Tanggal ride belakangan ini. */
  rideDates: string[];
  /** Peringatan hari-hari sebelumnya. */
  alerts: PastAlert[];
  config: SafetyConfig;
};

export type SafetyEvaluation = {
  level: SafetyLevel | null;
  signals: Signal[];
  /** Sinyal yang datanya belum cukup: tidak memicu peringatan dan tidak boleh ditampilkan sebagai aman (EC-DAT-07). */
  unknown: FatigueSignal[];
  action: SafetyAction | null;
  seeDoctor: boolean;
};

const FATIGUE: FatigueSignal[] = ["kesegaran", "hr_istirahat", "tidur", "ride_berat"];
const isFatigue = (signal: Signal): signal is FatigueSignal => FATIGUE.includes(signal as FatigueSignal);
const isNumber = (value: number | null | undefined): value is number => value != null;
const lastDates = (date: string, count: number) => Array.from({ length: count }, (_, i) => addDays(date, -i));

/** true = menyala, false = normal, null = datanya belum cukup. */
type Reading = boolean | null;

function readSleep({ date, days, config }: SafetyInput): Reading {
  const nights = lastDates(date, config.consecutiveDays).map((day) => days.find((d) => d.date === day)?.sleepH);
  // Satu malam yang cukup sudah mematahkan "berturut", walau malam lainnya tidak tercatat.
  if (nights.some((hours) => isNumber(hours) && hours >= config.sleepMinH)) return false;
  return nights.every(isNumber) ? true : null;
}

function readRestingHr({ date, days, config }: SafetyInput): Reading {
  const recent = lastDates(date, config.consecutiveDays).map((day) => days.find((d) => d.date === day)?.restingHr);
  const before = addDays(date, -config.consecutiveDays);
  const from = addDays(before, 1 - config.baselineDays);
  const baseline = days.filter((d) => d.date <= before && d.date >= from).map((d) => d.restingHr).filter(isNumber);
  if (baseline.length < config.baselineMinDays) return null;
  const limit = baseline.reduce((sum, bpm) => sum + bpm, 0) / baseline.length + config.rhrDeltaBpm;
  if (recent.some((bpm) => isNumber(bpm) && bpm < limit)) return false;
  return recent.every(isNumber) ? true : null;
}

/** BR-SAF-05: gejala berat → istirahat sampai bebas gejala, lalu ringan sampai satu ride selesai. Gejala terberat di jendela itu yang menentukan. */
function readIllness({ date, days, rideDates, config }: SafetyInput): Signal | null {
  const severeOn = days.filter((d) => d.illness === "berat" && d.date <= date).map((d) => d.date).sort().at(-1);
  if (severeOn && severeOn > addDays(date, -config.symptomFreeDays)) return "sakit";
  if (days.some((d) => d.date === date && d.illness === "pilek")) return "pilek";
  if (!severeOn) return null;
  const freeFrom = addDays(severeOn, config.symptomFreeDays);
  const hasRidden = rideDates.some((day) => day >= freeFrom && day < date);
  return !hasRidden && date < addDays(freeFrom, config.easingMaxDays) ? "mulai_ringan" : null;
}

/** Sinyal kelelahan yang sama juga tercatat di setiap hari sebelumnya, sampai genap `persistDays` hari. */
function hasPersisted(signals: Signal[], { date, alerts, config }: SafetyInput): boolean {
  const earlier = lastDates(date, config.persistDays).slice(1);
  return signals.filter(isFatigue).some((signal) => earlier.every((day) => alerts.some((alert) => alert.date === day && alert.signals.includes(signal))));
}

/** Hari Istirahat berturut-turut sampai hari ini. */
function restStreak({ date, alerts }: SafetyInput): number {
  let streak = 1;
  while (alerts.some((alert) => alert.level === "oranye" && alert.date === addDays(date, -streak))) streak++;
  return streak;
}

export function evaluateDay(input: SafetyInput): SafetyEvaluation {
  const readings: Record<FatigueSignal, Reading> = {
    kesegaran: input.formPct === null ? null : input.formPct < input.config.formPctMin,
    hr_istirahat: readRestingHr(input),
    tidur: readSleep(input),
    ride_berat: input.easyRideVeryHard,
  };
  const illness = readIllness(input);
  const signals: Signal[] = [...FATIGUE.filter((signal) => readings[signal]), ...(illness ? [illness] : [])];
  const unknown = FATIGUE.filter((signal) => readings[signal] === null);
  if (signals.length === 0) return { level: null, signals, unknown, action: null, seeDoctor: false };
  if (signals.length >= 2 || illness === "sakit" || hasPersisted(signals, input)) {
    return { level: "oranye", signals, unknown, action: "istirahat", seeDoctor: restStreak(input) > input.config.seeDoctorAfterDays };
  }
  return { level: "kuning", signals, unknown, action: illness === "pilek" ? "hanya_santai" : "ringankan", seeDoctor: false };
}
