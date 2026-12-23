export type FuelItem = {
  id: string;
  name: string;
  kind: "makanan" | "minuman" | "gel_bar";
  carbG: number;
  portionDesc: string;
  /** Ditambahkan pengguna dari label. */
  own: boolean;
  inStock: boolean;
  /** false hanya untuk item sendiri yang labelnya belum dicek terhadap pantangan sekarang (BR-FUE-05). */
  allowed: boolean;
};

/** Jawaban GET /api/fuel/items. */
export type FuelItems = {
  items: FuelItem[];
  /** Item terkurasi yang tidak bisa dipastikan aman untuk pengguna ini. */
  hiddenCount: number;
  /** "vegetarian", alergi, dan pantangan; kosong = tidak ada. */
  needs: string[];
  medical: boolean;
};
/** `kind` kosong ditolak server dengan pesan di kolomnya. */
export type NewFuelItem = { name: string; kind: FuelItem["kind"] | undefined; portionDesc: string; carbGPerPortion: number; labelChecked: boolean };

type Portion = { itemId: string; name: string; portionDesc: string; portions: number };
export type SessionFueling = {
  plan: {
    carbs: {
      gPerHour: number;
      isMaximum: boolean;
      totalG: number;
      plannedG: number;
      stops: (Portion & { minute: number; km: number | null })[];
      carry: (Portion & { alternatives: { id: string; name: string }[] })[];
      usesDefaults: boolean;
    } | null;
    medical: boolean;
    drink: { sipEveryMin: [number, number]; mlPerHour: [number, number] | null; hot: boolean };
  };
  preRide: { kind: "camilan" | "makan"; ideas: string[] };
};
