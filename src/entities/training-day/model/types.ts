import type { EventSummary } from "@/entities/event/@x/training-day";
import type { ProgressCard } from "@/entities/progress/@x/training-day";
import type { WeatherView } from "@/entities/weather/@x/training-day";

export type SessionKind = "istirahat" | "pemulihan" | "endurance" | "ride_panjang" | "tempo" | "interval";
export type Feeling = "segar" | "biasa" | "pegal" | "sakit";
/** Jawaban lanjutan "Sakit"; null = tidak dijawab, dianggap berat (BR-SAF-05). */
export type Illness = "berat" | "pilek";
export type FreshnessLabel = "segar" | "seimbang" | "sedikit_lelah" | "lelah";
export type HrRange = { min: number | null; max: number };

export type Session = {
  id: string;
  date: string;
  kind: SessionKind;
  durationMin: number;
  blocks: { minutes: number; zone: number }[];
  zoneTarget: number | null;
  hrRange: HrRange | null;
  status: "terjadwal" | "digeser" | "selesai" | "terlewat";
  explanation: string;
  /** Jam khusus dari usulan cuaca yang disetujui, "15:30". */
  rideTime: string | null;
};

export type WeekEvent = { id: string; name: string; date: string };

export type Week = {
  phase: "kalibrasi" | "fondasi" | "bangun" | "puncak" | "taper";
  recovery: boolean;
  explanation: string;
  sessions: Session[];
  /** Hari event tidak punya sesi (BR-EVT-02). */
  events: WeekEvent[];
  /** Tanpa istirahat; sesi terlewat yang dibuat ulang di hari lain dihitung sekali. */
  sessionCount: { done: number; total: number };
  /** unratedRides = ride tanpa beban (tanpa HR), belum masuk `done`. */
  load: { done: number; planned: number; unratedRides: number };
};

export type SessionShape = { kind: SessionKind; durationMin: number };
export type Signal = "kesegaran" | "hr_istirahat" | "tidur" | "ride_berat" | "sakit" | "pilek" | "mulai_ringan";

/** Peringatan hari ini dari mesin aturan (BR-SAF-01…04). */
export type SafetyAlert = {
  id: string;
  level: "kuning" | "oranye" | "merah";
  signals: Signal[];
  overridden: boolean;
  canOverride: boolean;
  seeDoctor: boolean;
  /** Perubahan sesi hari ini; null = sesinya tetap. */
  change: { from: SessionShape; to: SessionShape } | null;
  /** Berapa kali diabaikan dalam 14 hari. */
  overrides: number;
};

/** Usulan cuaca; program baru berubah setelah disetujui (BR-WEA-03). */
export type WeatherCard = {
  id: string;
  title: string;
  reason: string;
  from: SessionShape & { date: string; rideTime: string };
  to: { type: "jam"; rideTime: string } | { type: "hari"; date: string } | { type: "singkat"; durationMin: number } | { type: "istirahat" };
};

export type TrendPoint = { date: string; ctl: number; formPct: number | null };
/** Rekaman detak satu ride; null di `perMinute` = menit tanpa detak. `limits` = batas atas tiap zona. */
export type RideHr = { perMinute: (number | null)[]; limits: number[]; avgBpm: number | null; maxBpm: number | null };
/** label null = ride bebas, atau harinya belum selesai dan waktunya belum terpenuhi. */
export type Ride = { id: string; label: "sesuai" | "sebagian" | "belum_sesuai" | null; date: string; minutes: number; km: number | null; load: number | null;
  /** null = ride bebas. */
  kind: SessionKind | null; startTime: string; kmh: number | null; /** Hanya ride terakhir. */ hr: RideHr | null; /** Rekaman detaknya rusak: catatan untuk grafiknya. */ hrNote: string | null };

type HrSettings = { maxHr: number; zone2Max: number };
/** Usulan zona HR dari HR maksimum baru di ride tanggal `date`. */
export type ZoneCard = { id: string; date: string; from: HrSettings; to: HrSettings };

/** Usulan level fueling Terlatih; `ctl` dan `longRides` = alasannya. */
export type FuelLevelCard = { id: string; ctl: number; longRides: number };

/** Jawaban GET /api/today; data yang belum ada = null. */
export type Today = {
  date: string;
  body: { sleepH: number | null; restingHr: number | null; form: { pct: number; label: FreshnessLabel } | null; feeling: Feeling | null; illness: Illness | null };
  trend: TrendPoint[];
  locked: "skrining" | "bendera_merah" | null;
  /** Rentang HR dari usia, bukan dari intervals.icu. */
  hrEstimated: boolean;
  /** null = terkunci, dijeda, atau program sedang disusun. */
  week: Week | null;
  pause: { since: string } | null;
  alert: SafetyAlert | null;
  /** Tanda lelah yang datanya belum cukup untuk dinilai. */
  uncheckedSignals: Signal[];
  /** Event hari ini atau yang terdekat. */
  event: (EventSummary & { isPlanReady: boolean }) | null;
  weather: WeatherView;
  weatherCard: WeatherCard | null;
  zoneCard: ZoneCard | null;
  fuelLevelCard: FuelLevelCard | null;
  /** Jam sesi hari ini sudah selesai dan ride-nya belum masuk. `moveTo` = hari kosong terdekat minggu ini. */
  afterRide: { moveTo: string | null } | null;
  rides: Ride[];
  progress: ProgressCard;
  connection: "belum" | "terhubung" | "terputus";
  lastSyncAt: string | null;
};
