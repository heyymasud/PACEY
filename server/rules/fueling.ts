// Rencana fueling deterministik (arsitektur § 3.3e; BR-FUE-01/03…07). Angka karbo hanya dari fuel_item, cairan dari config_value.
import { type FuelLevel, TRAINED_ABOVE_MIN } from "./fueling-level";

export const FUEL_KINDS = ["makanan", "minuman", "gel_bar"] as const;
export type FuelItem = { id: string; name: string; kind: (typeof FUEL_KINDS)[number]; carbG: number; portionDesc: string; tags: string[]; own?: boolean };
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
  /** Level Terlatih berlaku untuk durasi ini; `tanpa_fruktosa` = batasnya tetap 60 g/jam karena tidak ada sumber fruktosa yang jelas. */
  trained: "berlaku" | "tanpa_fruktosa" | null;
};
export type FuelPlan = {
  /** null = sesi pendek (cukup minum) atau kondisi medis. */
  carbs: CarbPlan | null;
  /** BR-FUE-06: hanya saran umum + rujukan. */
  medical: boolean;
  drink: { sipEveryMin: [number, number]; mlPerHour: [number, number] | null; hot: boolean };
};
export type FuelInput = { level: FuelLevel; durationMin: number; stock: FuelItem[]; curated: FuelItem[]; needs: FoodNeeds; medical: boolean; avgSpeedKmh: number | null; heatIndexC: number | null; fluid: FluidTable };

const VEGETARIAN = "vegetarian";
const SAFE_PREFIX = "aman:";
const DURING_RIDE = "saat_ride";
const BEFORE_RIDE = "sebelum_ride";
const SINGLE_INGREDIENT = "bahan_tunggal";
const ANIMAL = "hewani";
const HIDDEN = "disembunyikan";
/** Bukan nama bahan, jadi tidak dicocokkan dengan isian bebas. */
const TECHNICAL_TAGS = [DURING_RIDE, BEFORE_RIDE, SINGLE_INGREDIENT, HIDDEN];
const PLANT_BASED = [VEGETARIAN, "vegan"];
/** Pilihan tetap di formulir profil; isian lain hanya bisa dicocokkan dengan nama bahan. */
const KNOWN_TERMS = [VEGETARIAN, "halal", "kafein", "kacang", "gluten", "susu", "telur", "seafood", "kedelai"];

const DRINK_ONLY_BELOW_MIN = 60;
const STANDARD_MAX_MIN = 120;
const STANDARD_G_PER_H = 30;
/** Juga batas serapan karbo selain fruktosa; di atasnya hanya dari campuran glukosa dan fruktosa. */
const LONG_MAX_G_PER_H = 60;
const TRAINED_MAX_G_PER_H = 90;
const FRUCTOSE = "fruktosa";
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

export const needTerms = ({ vegetarian, avoid }: FoodNeeds): string[] => [...new Set([...(vegetarian ? [VEGETARIAN] : []), ...avoid.map((term) => term.trim().toLowerCase())])].filter(Boolean);
export const freeTextTerms = (needs: FoodNeeds): string[] => needTerms(needs).filter((term) => !KNOWN_TERMS.includes(term));
/** Tag untuk item yang labelnya sudah dicek; hanya berlaku untuk pantangan saat itu, bukan yang ditambahkan nanti. */
export const checkedTags = (terms: string[]): string[] => terms.map((term) => SAFE_PREFIX + term);
/** Koreksi pengguna untuk satu item, diterjemahkan ke tag. */
export const visibilityTags = ({ hidden, checkedFor }: { hidden: boolean; checkedFor: string[] }): string[] => [...(hidden ? [HIDDEN] : []), ...checkedTags(checkedFor)];
export const OWN_ITEM_TAGS = [DURING_RIDE];

export type FoodVerdict = {
  allowed: boolean;
  hiddenByUser: boolean;
  /** Pantangan yang jelas ada di item terkurasi: tidak bisa ditampilkan pengguna. */
  contains: string[];
  /** Pantangan yang belum terbukti sesuai; pengguna boleh mengecek labelnya sendiri. */
  toCheck: string[];
  isAnimal: boolean;
};

/** BR-FUE-05. Hanya yang bisa dipastikan aman yang lolos; kandungan yang tidak diketahui = tidak aman. */
export function judgeFood({ name, tags, own = false }: Pick<FuelItem, "name" | "tags" | "own">, needs: FoodNeeds): FoodVerdict {
  const contents = [name, ...tags.filter((tag) => !tag.startsWith(SAFE_PREFIX) && !TECHNICAL_TAGS.includes(tag))].flatMap(words);
  const isMatch = (term: string) => PLANT_BASED.includes(term) ? tags.includes(ANIMAL) : words(term).some((word) => contents.includes(word));
  // Cocok sebagian ("buah naga" dengan pisang) belum pasti: tetap disembunyikan, tetapi boleh dicek pengguna.
  const isCertain = (term: string) => !PLANT_BASED.includes(term) && isMatch(term) && words(term).every((word) => contents.includes(word));
  const isChecked = (term: string) => tags.includes(SAFE_PREFIX + term);
  const terms = needTerms(needs);
  // Nama item sendiri bisa menipu ("roti tanpa susu"), jadi untuk item sendiri yang menentukan hanya pengecekan label.
  const contains = own ? [] : terms.filter(isCertain);
  const toCheck = terms.filter((term) => !contains.includes(term) && !isChecked(term) && (isMatch(term) || !tags.includes(SINGLE_INGREDIENT)));
  const hiddenByUser = tags.includes(HIDDEN);
  return { allowed: !hiddenByUser && contains.length === 0 && toCheck.length === 0, hiddenByUser, contains, toCheck, isAnimal: tags.includes(ANIMAL) };
}

export const isAllowed = (item: Pick<FuelItem, "name" | "tags" | "own">, needs: FoodNeeds): boolean => judgeFood(item, needs).allowed;

const isUsable = (needs: FoodNeeds) => (item: FuelItem) => item.tags.includes(DURING_RIDE) && item.carbG >= MIN_USEFUL_G && isAllowed(item, needs);
const unitOf = ({ carbG }: FuelItem) => (carbG > SPLIT_ABOVE_G ? 0.5 : 1);

type StopTarget = { durationMin: number; totalG: number; gPerHour: number; isMaximum: boolean };

function planStops(items: FuelItem[], { durationMin, totalG, gPerHour, isMaximum }: StopTarget, avgSpeedKmh: number | null) {
  const every = isMaximum ? LONG_STOP_EVERY_MIN : STOP_EVERY_MIN;
  const count = Math.floor((durationMin - LAST_STOP_BEFORE_END_MIN) / every);
  const stops: CarbPlan["stops"] = [];
  const grams: { minute: number; g: number; mixed: boolean }[] = [];
  let eaten = 0;
  /** Sisa jatah di jam terakhir dan sejak berangkat, untuk item yang ikut dihitung `counts`. */
  const roomFor = (minute: number, limit: number, counts: (stop: { mixed: boolean }) => boolean) => {
    const counted = grams.filter(counts);
    const sum = (rows: typeof grams) => rows.reduce((total, { g }) => total + g, 0);
    return Math.min((limit * minute) / 60 - sum(counted), limit - sum(counted.filter((stop) => stop.minute > minute - 60)));
  };
  for (let i = 0; i < count; i++) {
    const item = items[i % items.length];
    if (!item) break;
    const minute = (i + 1) * every;
    const goal = (totalG * (i + 1)) / count;
    // BR-FUE-01: batas per jam berlaku untuk jam mana pun, bukan rata-rata seluruh ride.
    const mixed = item.tags.includes(FRUCTOSE);
    // BR-FUE-02: di atas 60 g/jam hanya sumber fruktosa yang boleh menambah.
    const room = Math.min(roomFor(minute, gPerHour, () => true), mixed ? Infinity : roomFor(minute, LONG_MAX_G_PER_H, (stop) => !stop.mixed));
    const unit = unitOf(item);
    const unitG = unit * item.carbG;
    // Batas atas tidak boleh dilewati; target ±30 g/jam boleh dibulatkan ke porsi terdekat.
    const units = Math.max(0, isMaximum ? Math.floor(room / unitG) : Math.ceil((goal - eaten) / unitG - 0.5));
    if (units === 0) continue;
    const portions = units * unit;
    eaten += units * unitG;
    grams.push({ minute, g: units * unitG, mixed });
    stops.push({ minute, km: avgSpeedKmh === null ? null : Math.round((avgSpeedKmh * minute) / 60), itemId: item.id, name: item.name, portionDesc: item.portionDesc, portions });
  }
  return { stops, plannedG: Math.round(eaten) };
}

const isFood = ({ kind }: FuelItem) => kind === "makanan";

/** FR-FUE-05: item sejenis (makanan dengan makanan, kemasan dengan kemasan) dengan karbo setara yang belum ada di rencana. */
function findAlternatives(item: FuelItem, candidates: FuelItem[], usedIds: string[]) {
  return candidates.filter((other) => !usedIds.includes(other.id) && isFood(other) === isFood(item) && Math.abs(other.carbG - item.carbG) <= item.carbG * EQUIVALENT_SHARE).map(({ id, name }) => ({ id, name }));
}

/** Yang dipakai saat stok kosong atau tidak ada yang bisa dimakan saat ride (EC-FUE-01). */
export const pickDefaults = (curated: FuelItem[], needs: FoodNeeds): FuelItem[] => curated.filter(isUsable(needs)).slice(0, MAX_PLAN_ITEMS);
export const hasUsable = (stock: FuelItem[], needs: FoodNeeds): boolean => stock.some(isUsable(needs));

function planCarbs({ level, durationMin, stock, curated, needs, avgSpeedKmh }: FuelInput): CarbPlan {
  const isMaximum = durationMin > STANDARD_MAX_MIN;
  const isTrained = level === "terlatih" && durationMin > TRAINED_ABOVE_MIN;
  const usable = isUsable(needs);
  const own = stock.filter(usable);
  const defaults = curated.filter(usable);
  const isMixed = ({ tags }: FuelItem) => tags.includes(FRUCTOSE);
  const pool = own.length > 0 ? own : defaults;
  // Terlatih: sumber fruktosa didahulukan, supaya tidak terpotong oleh batas jumlah item.
  const items = (isTrained ? [...pool.filter(isMixed), ...pool.filter((item) => !isMixed(item))] : pool).slice(0, MAX_PLAN_ITEMS);
  const trained = !isTrained ? null : items.some(isMixed) ? "berlaku" : "tanpa_fruktosa";
  const gPerHour = trained === "berlaku" ? TRAINED_MAX_G_PER_H : isMaximum ? LONG_MAX_G_PER_H : STANDARD_G_PER_H;
  const totalG = Math.round((gPerHour * durationMin) / 60);
  const { stops, plannedG } = planStops(items, { durationMin, totalG, gPerHour, isMaximum }, avgSpeedKmh);
  const used = items.filter(({ id }) => stops.some((stop) => stop.itemId === id));
  const usedIds = used.map(({ id }) => id);
  const candidates = [...own, ...defaults.filter(({ id }) => !own.some((item) => item.id === id))];
  const carry = used.map((item) => ({
    itemId: item.id, name: item.name, portionDesc: item.portionDesc,
    portions: stops.filter((stop) => stop.itemId === item.id).reduce((sum, stop) => sum + stop.portions, 0),
    alternatives: findAlternatives(item, candidates, usedIds),
  }));
  return { gPerHour, isMaximum, totalG, plannedG, stops, carry, usesDefaults: own.length === 0, trained };
}

export function planFueling(input: FuelInput): FuelPlan {
  const { durationMin, medical, fluid, heatIndexC } = input;
  return {
    carbs: medical || durationMin < DRINK_ONLY_BELOW_MIN ? null : planCarbs(input),
    medical,
    drink: { sipEveryMin: fluid.sip_every_min, mlPerHour: medical ? null : fluid.ml_per_h, hot: heatIndexC !== null && heatIndexC >= fluid.hot_heat_index_c },
  };
}

const pickIdeas = (curated: FuelItem[], needs: FoodNeeds, duringRide: boolean) =>
  curated.filter((item) => item.tags.includes(BEFORE_RIDE) && item.tags.includes(DURING_RIDE) === duringRide && isAllowed(item, needs)).slice(0, MAX_MEAL_IDEAS).map(({ name }) => name);

/** Sumber karbo untuk makan besar: jauh sebelum atau setelah ride. */
export const suggestMeals = (curated: FuelItem[], needs: FoodNeeds): string[] => pickIdeas(curated, needs, false);

/** Makan sebelum ride sesuai jam gowes (FR-FUE-02); tanpa angka. */
export function suggestPreRide(rideMinutes: number, curated: FuelItem[], needs: FoodNeeds): { kind: "camilan" | "makan"; ideas: string[] } {
  const isEarly = rideMinutes < EARLY_RIDE_BEFORE_MIN;
  return { kind: isEarly ? "camilan" : "makan", ideas: pickIdeas(curated, needs, isEarly) };
}
