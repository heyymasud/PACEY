// Rencana fueling deterministik (arsitektur § 3.3e; BR-FUE-01/03…07). Angka karbo hanya dari fuel_item, cairan dari config_value.
export const FUEL_KINDS = ["makanan", "minuman", "gel_bar"] as const;
export type FuelItem = { id: string; name: string; kind: (typeof FUEL_KINDS)[number]; carbG: number; portionDesc: string; tags: string[] };
/** `avoid` = alergi + pantangan, teks bebas huruf kecil. */
export type FoodNeeds = { vegetarian: boolean; avoid: string[] };
export type FluidTable = { sip_every_min: [number, number]; ml_per_h: [number, number]; hot_heat_index_c: number };

export type FuelPortion = { itemId: string; name: string; portionDesc: string; portions: number };
export type CarryItem = FuelPortion & { alternatives: { id: string; name: string }[] };
export type CarbPlan = {
  gPerHour: number;
  /** true = batas atas (>120 menit), bukan perkiraan. */
  isMaximum: boolean;
  totalG: number;
  plannedG: number;
  stops: ({ minute: number; km: number | null } & FuelPortion)[];
  carry: CarryItem[];
  /** Stok kosong atau tidak ada yang bisa dipakai: memakai daftar terkurasi (EC-FUE-01). */
  usesDefaults: boolean;
};
export type FuelPlan = {
  /** null = sesi pendek (cukup minum) atau kondisi medis. */
  carbs: CarbPlan | null;
  /** BR-FUE-06: hanya saran umum + rujukan. */
  medical: boolean;
  drink: { sipEveryMin: [number, number]; mlPerHour: [number, number] | null; hot: boolean };
};
export type FuelInput = { durationMin: number; stock: FuelItem[]; curated: FuelItem[]; needs: FoodNeeds; medical: boolean; avgSpeedKmh: number | null; heatIndexC: number | null; fluid: FluidTable };

const VEGETARIAN = "vegetarian";
const SAFE_PREFIX = "aman:";
const DURING_RIDE = "saat_ride";
const BEFORE_RIDE = "sebelum_ride";
const SINGLE_INGREDIENT = "bahan_tunggal";

const DRINK_ONLY_BELOW_MIN = 60;
const STANDARD_MAX_MIN = 120;
const STANDARD_G_PER_H = 30;
const LONG_MAX_G_PER_H = 60;
/** Jeda makan yang mudah diingat. */
const STOP_EVERY_MIN = 30;
const LONG_STOP_EVERY_MIN = 20;
/** Tidak perlu makan lagi menjelang selesai. */
const LAST_STOP_BEFORE_END_MIN = 15;
/** Porsi di atas ini boleh dibagi dua. */
const SPLIT_ABOVE_G = 25;
const MIN_USEFUL_G = 5;
const MAX_PLAN_ITEMS = 3;
const EQUIVALENT_SHARE = 0.25;
/** Berangkat sebelum jam ini: belum sempat makan besar. */
const EARLY_RIDE_BEFORE_MIN = 8 * 60;
const MAX_MEAL_IDEAS = 3;

const words = (text: string) => text.toLowerCase().split(/[^\p{L}]+/u).filter((word) => word.length > 2);

export const needTerms = ({ vegetarian, avoid }: FoodNeeds): string[] => [...(vegetarian ? [VEGETARIAN] : []), ...avoid.map((term) => term.trim().toLowerCase())].filter(Boolean);
/** Tag untuk item yang labelnya sudah dicek pengguna; hanya berlaku untuk pantangan saat itu, bukan yang ditambahkan nanti. */
export const checkedTags = (needs: FoodNeeds): string[] => needTerms(needs).map((term) => SAFE_PREFIX + term);
export const OWN_ITEM_TAGS = [DURING_RIDE];

/** BR-FUE-05. Hanya yang bisa dipastikan aman yang lolos; kandungan yang tidak diketahui = tidak aman. */
export function isAllowed({ name, tags }: Pick<FuelItem, "name" | "tags">, needs: FoodNeeds): boolean {
  const terms = needTerms(needs);
  if (terms.every((term) => tags.includes(SAFE_PREFIX + term))) return true; // juga saat tidak ada pantangan
  if (!tags.includes(SINGLE_INGREDIENT)) return false;
  if (needs.vegetarian && tags.includes("hewani")) return false;
  const contents = [...words(name), ...tags.flatMap(words)];
  return !needs.avoid.some((term) => words(term).some((word) => contents.includes(word)));
}

const isUsable = (needs: FoodNeeds) => (item: FuelItem) => item.tags.includes(DURING_RIDE) && item.carbG >= MIN_USEFUL_G && isAllowed(item, needs);
const unitOf = ({ carbG }: FuelItem) => (carbG > SPLIT_ABOVE_G ? 0.5 : 1);

function planStops(items: FuelItem[], durationMin: number, totalG: number, isMaximum: boolean, avgSpeedKmh: number | null) {
  const every = isMaximum ? LONG_STOP_EVERY_MIN : STOP_EVERY_MIN;
  const count = Math.floor((durationMin - LAST_STOP_BEFORE_END_MIN) / every);
  const stops: CarbPlan["stops"] = [];
  let eaten = 0;
  for (let i = 0; i < count; i++) {
    const item = items[i % items.length];
    if (!item) break;
    const goal = (totalG * (i + 1)) / count;
    const unit = unitOf(item);
    const unitG = unit * item.carbG;
    let portions = 0;
    // Batas atas tidak boleh dilewati; target ±30 g/jam boleh dibulatkan ke porsi terdekat.
    while (isMaximum ? eaten + unitG <= goal : eaten + unitG / 2 < goal) {
      portions += unit;
      eaten += unitG;
    }
    if (portions === 0) continue;
    const minute = (i + 1) * every;
    stops.push({ minute, km: avgSpeedKmh === null ? null : Math.round((avgSpeedKmh * minute) / 60), itemId: item.id, name: item.name, portionDesc: item.portionDesc, portions });
  }
  return { stops, plannedG: Math.round(eaten) };
}

const isFood = ({ kind }: FuelItem) => kind === "makanan";

/** FR-FUE-05: item sejenis (makanan dengan makanan, kemasan dengan kemasan) dengan karbo setara yang belum ada di rencana. */
function findAlternatives(item: FuelItem, candidates: FuelItem[], usedIds: string[]) {
  return candidates.filter((other) => !usedIds.includes(other.id) && isFood(other) === isFood(item) && Math.abs(other.carbG - item.carbG) <= item.carbG * EQUIVALENT_SHARE).map(({ id, name }) => ({ id, name }));
}

function planCarbs({ durationMin, stock, curated, needs, avgSpeedKmh }: FuelInput): CarbPlan {
  const isMaximum = durationMin > STANDARD_MAX_MIN;
  const gPerHour = isMaximum ? LONG_MAX_G_PER_H : STANDARD_G_PER_H;
  const totalG = Math.round((gPerHour * durationMin) / 60);
  const usable = isUsable(needs);
  const own = stock.filter(usable);
  const defaults = curated.filter(usable);
  const items = (own.length > 0 ? own : defaults).slice(0, MAX_PLAN_ITEMS);
  const { stops, plannedG } = planStops(items, durationMin, totalG, isMaximum, avgSpeedKmh);
  const used = items.filter(({ id }) => stops.some((stop) => stop.itemId === id));
  const usedIds = used.map(({ id }) => id);
  const candidates = [...own, ...defaults.filter(({ id }) => !own.some((item) => item.id === id))];
  const carry = used.map((item) => ({
    itemId: item.id, name: item.name, portionDesc: item.portionDesc,
    portions: stops.filter((stop) => stop.itemId === item.id).reduce((sum, stop) => sum + stop.portions, 0),
    alternatives: findAlternatives(item, candidates, usedIds),
  }));
  return { gPerHour, isMaximum, totalG, plannedG, stops, carry, usesDefaults: own.length === 0 };
}

export function planFueling(input: FuelInput): FuelPlan {
  const { durationMin, medical, fluid, heatIndexC } = input;
  return {
    carbs: medical || durationMin < DRINK_ONLY_BELOW_MIN ? null : planCarbs(input),
    medical,
    drink: { sipEveryMin: fluid.sip_every_min, mlPerHour: medical ? null : fluid.ml_per_h, hot: heatIndexC !== null && heatIndexC >= fluid.hot_heat_index_c },
  };
}

/** Makan sebelum ride sesuai jam gowes (FR-FUE-02); tanpa angka. */
export function suggestPreRide(rideMinutes: number, curated: FuelItem[], needs: FoodNeeds): { kind: "camilan" | "makan"; ideas: string[] } {
  const isEarly = rideMinutes < EARLY_RIDE_BEFORE_MIN;
  const ideas = curated.filter((item) => item.tags.includes(BEFORE_RIDE) && item.tags.includes(DURING_RIDE) === isEarly && isAllowed(item, needs)).slice(0, MAX_MEAL_IDEAS);
  return { kind: isEarly ? "camilan" : "makan", ideas: ideas.map(({ name }) => name) };
}
