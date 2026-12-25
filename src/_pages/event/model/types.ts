import type { EventDraft, EventSummary } from "@/entities/event";
import type { SessionFueling } from "@/entities/fuel-item";
import type { HrRange, SafetyAlert, Today } from "@/entities/training-day";
import type { WeatherView } from "@/entities/weather";

export type Climb = { fromKm: number; toKm: number; gainM: number; gradePct: number };
export type Route = { profile: { km: number; m: number }[]; climbs: Climb[] };
/** Hasil membaca file GPX; koordinatnya tidak ikut. */
export type RouteFile = Route & { distanceKm: number; elevationM: number | null; waterStationsKm: number[] };

/** Yang dikirim formulir; isian yang bukan angka dikirim apa adanya dan ditolak server dengan pesan per isian. */
export type EventForm = Omit<EventDraft, "distanceKm" | "elevationM"> & { distanceKm: number | string; elevationM: number | string | null; waterStationsKm: (number | string)[]; route: Route | null };

/** Jawaban GET /api/events. */
export type EventList = { today: string; events: EventSummary[] };

export type Readiness =
  | { status: "tidak_diketahui"; neededCtl: number }
  | { status: "cukup"; ctl: number; neededCtl: number }
  | { status: "terlalu_singkat"; ctl: number; neededCtl: number; shorterKm: number | null; earliestDate: string | null };
export type RoadStage = { stage: "latihan" | "puncak" | "taper" | "event" | "pemulihan"; date: string };
export type PacePart = { part: "awal" | "tengah" | "akhir"; fromKm: number; toKm: number; zone: 2 | 3; hr: HrRange | null };
export type CarbLoad = { kind: "porsi"; extraPortions: number } | { kind: "gram"; gPerKg: [number, number]; hours: [number, number]; gramsPerDay: [number, number] | null };
export type RacePlan = { pacing: PacePart[]; hrEstimated: boolean; fueling: SessionFueling; /** null = tidak perlu, atau ada kondisi medis. */ carbLoad: CarbLoad | null; weather: WeatherView };
export type EventResult = { rideId: string; minutes: number; km: number; isFinished: boolean; /** null = detaknya tidak terbaca. */ pacing: { highMin: number; isTooHard: boolean } | null };

/** Jawaban GET /api/events/:id; bagiannya terisi menurut waktu. */
export type EventDetail = {
  event: EventSummary & { waterStationsKm: number[]; route: Route | null; safeFinish: boolean };
  today: string;
  locked: Today["locked"];
  estimateMin: number;
  /** Event utama lain, yang tergantikan bila event ini dijadikan utama. */
  otherMain: string | null;
  readiness: Readiness | null;
  /** Hanya event utama. */
  road: RoadStage[] | null;
  alert: SafetyAlert | null;
  /** Mulai 3 hari sebelum event; null selama program terkunci. */
  plan: RacePlan | null;
  result: EventResult | null;
};
