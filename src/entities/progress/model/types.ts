export type Gender = "pria" | "wanita";

/** Kartu di Hari ini. `missions.total` 0 = belum ada misi minggu ini. */
export type ProgressCard = { gender: Gender; tier: number; xp: number; /** XP untuk tier 2, 3, dan seterusnya. */ thresholds: number[]; missions: { done: number; total: number } };

export type Mission = { kind: "sesi" | "istirahat" | "ride_panjang" | "checkin" | "rasa_ride" | "jarak"; status: "aktif" | "selesai" | "gagal" | "dilewati"; count: number; target: number };
export type BadgeKey = "sesi_pertama" | "ride_jauh" | "tanjakan" | "konsisten_1" | "konsisten_2" | "total_km" | "event";
export type BadgeRules = { rideKm: number; climbM: number; totalKm: number; weeks: [number, number] };
export type ProofKind = "kebugaran" | "hr_istirahat" | "berat" | "kecepatan";
export type Proof = { kind: ProofKind; from: number; to: number; trend: "naik" | "turun" | "tetap"; /** Hanya kecepatan. */ bpm: number | null };
/** `missing` = ukuran yang datanya belum cukup. */
export type ProofSet = { proofs: Proof[]; missing: ProofKind[] };
type XpSource = "sesuai" | "sebagian" | "belum_sesuai" | "istirahat" | "ride_bebas" | "checkin" | "minggu_penuh" | "misi" | "lencana";

/** Jawaban GET /api/progress. */
export type Progress = Omit<ProgressCard, "missions"> & {
  hasProgram: boolean; isConnected: boolean; /** Terkunci atau dijeda. */ isStopped: boolean;
  /** Tier terakhir yang perayaannya sudah dilihat. */
  seenTier: number;
  values: Record<XpSource, number>;
  missions: Mission[];
  /** date null = belum didapat. */
  badges: { key: BadgeKey; date: string | null }[];
  badgeRules: BadgeRules;
  proof: ProofSet;
  away: { from: number; to: number } | null;
  /** "2026-11"; null = belum ada rapor. */
  lastMonth: string | null;
};

/** Jawaban GET /api/progress/:bulan. */
export type MonthReport = { month: string; rides: number; km: number; minutes: number; longestKm: number; weeks: { consistent: number; total: number }; xp: number; badges: BadgeKey[]; badgeRules: BadgeRules; proof: ProofSet };
