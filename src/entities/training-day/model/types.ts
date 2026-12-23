export type SessionKind = "istirahat" | "pemulihan" | "endurance" | "ride_panjang" | "tempo" | "interval";
export type Feeling = "segar" | "biasa" | "pegal" | "sakit";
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
  status: "terjadwal" | "digeser" | "selesai";
  explanation: string;
};

export type Week = {
  phase: "kalibrasi" | "fondasi" | "bangun";
  recovery: boolean;
  explanation: string;
  sessions: Session[];
  /** unratedRides = ride tanpa beban (tanpa HR), belum masuk `done`. */
  load: { done: number; planned: number; unratedRides: number };
};

export type TrendPoint = { date: string; ctl: number; formPct: number | null };
/** label null = ride bebas, atau harinya belum selesai dan waktunya belum terpenuhi. */
export type Ride = { id: string; label: "sesuai" | "sebagian" | "belum_sesuai" | null; date: string; minutes: number; km: number | null; load: number | null };

/** Jawaban GET /api/today; data yang belum ada = null. */
export type Today = {
  date: string;
  body: { sleepH: number | null; restingHr: number | null; form: { pct: number; label: FreshnessLabel } | null; feeling: Feeling | null };
  trend: TrendPoint[];
  locked: "skrining" | "bendera_merah" | null;
  /** Rentang HR dari usia, bukan dari intervals.icu. */
  hrEstimated: boolean;
  /** null = terkunci, atau program sedang disusun. */
  week: Week | null;
  alert: "kuning" | "oranye" | "merah" | null;
  rides: Ride[];
  connection: "belum" | "terhubung" | "terputus";
  lastSyncAt: string | null;
};
