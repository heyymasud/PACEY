// Cuaca jam gowes → masalah → satu usulan (BR-WEA-01/02; arsitektur § 3.3f). Fungsi murni.
import { t } from "../i18n";
import { STEP_MIN } from "./program-constraints";
import { type Block, SESSION_LIBRARY, type SessionKind } from "./program";
import { formatTimeOfDay } from "../time";
import { isHard } from "./session-change";

export type Rain = "tidak" | "ringan" | "lebat" | "petir";
/** Satu slot prakiraan; berlaku sejak `at` selama SLOT_MS. */
export type Slot = { at: string; tempC: number; humidity: number; windKmh: number; rain: Rain; desc: string };
export type AqiHour = { at: string; aqi: number };
export type RideWeather = { tempC: number; heatIndexC: number; windKmh: number; rain: Rain; desc: string; aqi: number | null };
export type Thresholds = { hotC: number; dangerC: number; aqiReduce: number; aqiStop: number };
export type Problem = "petir" | "hujan_lebat" | "panas_bahaya" | "udara_buruk" | "panas" | "udara_sedang" | "hujan_ringan";

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
export const SLOT_MS = 3 * HOUR_MS;
const RAIN_RANK: Rain[] = ["tidak", "ringan", "lebat", "petir"];

const toF = (c: number) => (c * 9) / 5 + 32;
const toC = (f: number) => ((f - 32) * 5) / 9;

/** Regresi Rothfusz NWS beserta penyesuaiannya. https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml */
export function heatIndexC(tempC: number, humidity: number): number {
  const t = toF(tempC);
  const simple = (0.5 * (t + 61 + (t - 68) * 1.2 + humidity * 0.094) + t) / 2;
  if (simple < 80) return toC(simple);
  let index = -42.379 + 2.04901523 * t + 10.14333127 * humidity - 0.22475541 * t * humidity - 0.00683783 * t * t - 0.05481717 * humidity * humidity
    + 0.00122874 * t * t * humidity + 0.00085282 * t * humidity * humidity - 0.00000199 * t * t * humidity * humidity;
  if (humidity < 13 && t >= 80 && t <= 112) index -= ((13 - humidity) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
  if (humidity > 85 && t >= 80 && t <= 87) index += ((humidity - 85) / 10) * ((87 - t) / 5);
  return toC(index);
}

/** Slot terdekat dalam ±3 jam, untuk heat index ride yang sudah dijalani (BR-INS-04). */
export function nearestHeatIndex(slots: Slot[], at: Date): number | null {
  const distance = (slot: Slot) => Math.abs(Date.parse(slot.at) - at.getTime());
  const nearest = slots.reduce<Slot | null>((best, slot) => (best === null || distance(slot) < distance(best) ? slot : best), null);
  return nearest && distance(nearest) <= SLOT_MS ? heatIndexC(nearest.tempC, nearest.humidity) : null;
}

/** Keadaan terburuk selama gowes. null = jam mulainya di luar jangkauan prakiraan. */
export function readRideWeather(slots: Slot[], hours: AqiHour[], startMs: number, durationMin: number): RideWeather | null {
  const endMs = startMs + durationMin * MINUTE_MS;
  const overlaps = (at: string, lengthMs: number) => Date.parse(at) < endMs && Date.parse(at) + lengthMs > startMs;
  const during = slots.filter(({ at }) => overlaps(at, SLOT_MS));
  if (!during.some(({ at }) => Date.parse(at) <= startMs)) return null;
  const hottest = during.reduce((a, b) => (heatIndexC(b.tempC, b.humidity) > heatIndexC(a.tempC, a.humidity) ? b : a));
  const wettest = during.reduce((a, b) => (RAIN_RANK.indexOf(b.rain) > RAIN_RANK.indexOf(a.rain) ? b : a));
  const air = hours.filter(({ at }) => overlaps(at, HOUR_MS)).map(({ aqi }) => aqi);
  return {
    tempC: Math.round(hottest.tempC), heatIndexC: Math.round(heatIndexC(hottest.tempC, hottest.humidity)), windKmh: Math.round(Math.max(...during.map(({ windKmh }) => windKmh))),
    rain: wettest.rain, desc: t(wettest.desc), aqi: air.length > 0 ? Math.round(Math.max(...air)) : null,
  };
}

const MOVE: Problem[] = ["petir", "hujan_lebat", "panas_bahaya", "udara_buruk"];
const EASE: Problem[] = ["panas", "udara_sedang"];

/** Putusan cuaca di dekat sesi: `tunda` = masalah yang memindahkan sesi (BR-WEA-01), bukan izin dari kondisi badan. */
export type WeatherLevel = "aman" | "hati_hati" | "tunda";
export const levelFor = ([worst]: Problem[]): WeatherLevel => (!worst ? "aman" : MOVE.includes(worst) ? "tunda" : "hati_hati");

/** Urut dari yang paling gawat (BR-WEA-01). */
export function findProblems({ rain, heatIndexC: heat, aqi }: RideWeather, { hotC, dangerC, aqiReduce, aqiStop }: Thresholds): Problem[] {
  const found: [boolean, Problem][] = [
    [rain === "petir", "petir"], [rain === "lebat", "hujan_lebat"], [heat >= dangerC, "panas_bahaya"], [aqi !== null && aqi >= aqiStop, "udara_buruk"],
    [heat >= hotC && heat < dangerC, "panas"], [aqi !== null && aqi >= aqiReduce && aqi < aqiStop, "udara_sedang"], [rain === "ringan", "hujan_ringan"],
  ];
  return found.filter(([on]) => on).map(([, problem]) => problem);
}

export type WeatherChange =
  | { type: "jam"; rideTime: string }
  | { type: "hari"; date: string }
  | { type: "singkat"; kind: SessionKind; durationMin: number; zoneTarget: number | null; blocks: Block[] }
  | { type: "istirahat" };
export type WeatherProposal = { problem: Problem; to: WeatherChange };

export type WeatherOptions = {
  session: { kind: SessionKind; durationMin: number; blocks: Block[] };
  /** Menit sejak tengah malam. */
  startMin: number;
  weather: RideWeather;
  /** Jam lain di hari yang sama yang masih bisa dipakai. */
  times: { startMin: number; weather: RideWeather }[];
  /** Hari lain minggu itu yang kosong dan lolos BR-PRG-02/09, urut tanggal. */
  days: { date: string; weather: RideWeather }[];
  thresholds: Thresholds;
  shortenRatio: number;
};

/** Sesi berat yang sama, lebih singkat: blok dikurangi dari belakang sampai muat separuh durasi (PRD § 8.3). null = sudah paling singkat. */
function shortenHard({ kind, durationMin, blocks }: WeatherOptions["session"], ratio: number): WeatherChange | null {
  const { min, zone } = SESSION_LIBRARY[kind];
  const short = Math.max(min, Math.round((durationMin * ratio) / STEP_MIN) * STEP_MIN);
  if (short >= durationMin) return null;
  const kept = [...blocks];
  while (kept.length > 1 && kept.reduce((sum, { minutes }) => sum + minutes, 0) > short / 2) kept.pop();
  return kept.reduce((sum, { minutes }) => sum + minutes, 0) > short / 2 ? null : { type: "singkat", kind, durationMin: short, zoneTarget: zone, blocks: kept };
}

/** Satu usulan sesuai urutan BR-WEA-02, atau null bila cukup tips. */
export function proposeForWeather({ session, startMin, weather, times, days, thresholds, shortenRatio }: WeatherOptions): WeatherProposal | null {
  const [problem] = findProblems(weather, thresholds);
  if (!problem || problem === "hujan_ringan") return null;
  const has = (list: Problem[]) => (option: { weather: RideWeather }) => findProblems(option.weather, thresholds).some((p) => list.includes(p));
  const byDistance = [...times].sort((a, b) => Math.abs(a.startMin - startMin) - Math.abs(b.startMin - startMin));
  const clear = byDistance.filter((option) => !has([...MOVE, ...EASE])(option));
  if (EASE.includes(problem)) {
    const earlier = problem === "panas" ? clear.find((option) => option.startMin < startMin) : undefined;
    if (earlier) return { problem, to: { type: "jam", rideTime: formatTimeOfDay(earlier.startMin) } };
    const short = isHard(session.kind) ? shortenHard(session, shortenRatio) : null;
    return short && { problem, to: short };
  }
  const time = clear[0] ?? byDistance.find((option) => !has(MOVE)(option));
  if (time) return { problem, to: { type: "jam", rideTime: formatTimeOfDay(time.startMin) } };
  const day = days.find((option) => !has(MOVE)(option));
  return { problem, to: day ? { type: "hari", date: day.date } : { type: "istirahat" } };
}

const HEADLINES: Record<Problem, string> = {
  petir: "Petir", hujan_lebat: "Hujan", panas_bahaya: "Panas berbahaya", udara_buruk: "Udara sangat tidak sehat", panas: "Panas", udara_sedang: "Udara tidak sehat", hujan_ringan: "Hujan ringan",
};
export const headline = (problem: Problem, when: string) => t("{problem} di jam gowes {when}", { problem: t(HEADLINES[problem]), when });

const REASONS: Record<WeatherChange["type"], string> = {
  jam: "Di jam ini prakiraannya lebih aman.",
  hari: "Tidak ada jam yang aman di hari itu. Hari penggantinya masih kosong.",
  singkat: "Sesi yang lebih singkat mengurangi waktumu di cuaca seperti ini.",
  istirahat: "Tidak ada jam yang aman di hari itu, dan tidak ada hari kosong yang prakiraannya aman. Istirahat tidak dihitung terlewat.",
};
export const explainChange = ({ type }: WeatherChange) => t(REASONS[type]);

const TIPS: Record<Exclude<Problem, "hujan_lebat">, string> = {
  hujan_ringan: "Hujan ringan: nyalakan lampu, rem lebih awal, dan hindari garis cat jalan yang licin.",
  panas: "Panas: kayuh lebih pelan, dan berteduh bila pusing.",
  udara_sedang: "Udara tidak sehat: kayuh lebih pelan dan jangan berlama-lama.",
  udara_buruk: "Udara sangat tidak sehat: sebaiknya tidak gowes di luar.",
  petir: "Ada petir: jangan gowes di luar selama badai.",
  panas_bahaya: "Panas berbahaya: jangan gowes di jam ini.",
};

/** Problem urut dari yang paling gawat. Kelompok lebat juga berisi "Hujan Sedang", jadi sarannya memakai kata BMKG sendiri. */
export function tipFor([worst]: Problem[], desc: string): string | null {
  if (!worst) return null;
  return worst === "hujan_lebat" ? t("{desc}: tunda sampai reda.", { desc: `${desc.charAt(0).toUpperCase()}${desc.slice(1).toLowerCase()}` }) : t(TIPS[worst]);
}
