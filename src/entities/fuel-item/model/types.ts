export type FuelItem = {
  id: string;
  name: string;
  kind: "makanan" | "minuman" | "gel_bar";
  carbG: number;
  portionDesc: string;
  /** Ditambahkan pengguna dari label. */
  own: boolean;
  inStock: boolean;
  /** false = disembunyikan dan tidak dipakai di rencana (BR-FUE-05); alasannya di empat kolom berikut. */
  allowed: boolean;
  hiddenByUser: boolean;
  /** Pantangan yang jelas ada di item: tidak bisa ditampilkan. */
  contains: string[];
  /** Pantangan yang belum terbukti sesuai. */
  toCheck: string[];
  isAnimal: boolean;
};

/** Jawaban GET /api/fuel/items. */
export type FuelItems = {
  items: FuelItem[];
  /** "vegetarian", alergi, dan pantangan; kosong = tidak ada. */
  needs: string[];
  /** Bagian dari `needs` yang diketik bebas: hanya dicocokkan dengan nama bahan. */
  freeText: string[];
  medical: boolean;
  level: "standar" | "terlatih";
};
/** `kind` kosong ditolak server dengan pesan di kolomnya. */
export type NewFuelItem = { name: string; kind: FuelItem["kind"] | undefined; portionDesc: string; carbGPerPortion: number; checkedFor: string[] };

type Portion = { itemId: string; name: string; portionDesc: string; portions: number };
export type SessionFueling = {
  plan: {
    carbs: {
      gPerHour: number;
      isMaximum: boolean;
      totalG: number;
      plannedG: number;
      /** Diteguk sepanjang jalan, tidak ada di `stops` (BR-FUE-08). */
      drink: (Portion & { minutesPerPortion: number; sipsPerPortion: number }) | null;
      stops: (Portion & { minute: number; km: number | null })[];
      carry: (Portion & { alternatives: { id: string; name: string }[] })[];
      usesDefaults: boolean;
      /** Level Terlatih untuk durasi ini; `tanpa_fruktosa` = tetap 60 g/jam. null = tidak berlaku. */
      trained: "berlaku" | "tanpa_fruktosa" | null;
    } | null;
    medical: boolean;
    drink: { sipEveryMin: [number, number]; mlPerHour: [number, number] | null; hot: boolean };
  };
  preRide: { kind: "camilan" | "makan"; ideas: string[] };
};
