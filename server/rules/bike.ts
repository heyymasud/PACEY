// Sepeda mana yang dipakai di satu ride. Fungsi murni.
export const BIKE_KINDS = ["road", "mtb", "gravel", "harian"] as const;
export type BikeKind = (typeof BIKE_KINDS)[number];
export type Bike = { id: string; name: string; kind: BikeKind; weightKg: number | null };

/** Jam dan bike computer mencatat sepeda harian sebagai "road" juga. */
const FITS: Record<string, BikeKind[]> = { road: ["road", "harian"], mtb: ["mtb"], gravel: ["gravel"], lainnya: ["harian"] };

/** null = tidak ada sepeda yang cocok: lebih baik kosong daripada salah. */
export function pickBike(bikes: Bike[], { chosenId, lastId, rideKind }: { chosenId: string | null; lastId: string | null; rideKind: string | null }): Bike | null {
  const find = (id: string | null) => bikes.find((bike) => bike.id === id);
  const kinds = FITS[rideKind ?? "road"] ?? [];
  return find(chosenId) ?? find(lastId) ?? kinds.flatMap((kind) => bikes.filter((bike) => bike.kind === kind))[0] ?? null;
}
