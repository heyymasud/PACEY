// Kapan level fueling Terlatih boleh ditawarkan (BR-FUE-02). Angkanya dari config fue.trained_unlock.
/** Ride "panjang" di aturan ini: lebih dari 2,5 jam. */
export const TRAINED_ABOVE_MIN = 150;
export type TrainedUnlock = { ctl_min: number; long_rides_min: number; reoffer_days: number };
export type FuelLevel = "standar" | "terlatih";
export type LevelFacts = { level: FuelLevel; medical: boolean; stopped: boolean; ctl: number | null; longRides: number; /** null = belum pernah ditolak atau dikembalikan. */ daysSinceRefused: number | null };

export const canOfferTrained = ({ level, medical, stopped, ctl, longRides, daysSinceRefused }: LevelFacts, { ctl_min, long_rides_min, reoffer_days }: TrainedUnlock): boolean =>
  level === "standar" && !medical && !stopped && ctl !== null && ctl >= ctl_min && longRides >= long_rides_min && (daysSinceRefused === null || daysSinceRefused >= reoffer_days);
