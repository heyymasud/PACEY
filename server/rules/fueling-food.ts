// Makanan yang boleh disarankan: pantangan, item yang disembunyikan, dan ide makan sebelum ride (BR-FUE-05, FR-FUE-02).
export const FUEL_KINDS = ["makanan", "minuman", "gel_bar"] as const;
export type FuelItem = { id: string; name: string; kind: (typeof FUEL_KINDS)[number]; carbG: number; portionDesc: string; tags: string[]; own?: boolean };
/** `avoid` = alergi + pantangan, teks bebas huruf kecil. */
export type FoodNeeds = { vegetarian: boolean; avoid: string[] };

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

const MIN_USEFUL_G = 5;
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

export const isUsable = (needs: FoodNeeds) => (item: FuelItem) => item.tags.includes(DURING_RIDE) && item.carbG >= MIN_USEFUL_G && isAllowed(item, needs);

const pickIdeas = (curated: FuelItem[], needs: FoodNeeds, duringRide: boolean) =>
  curated.filter((item) => item.tags.includes(BEFORE_RIDE) && item.tags.includes(DURING_RIDE) === duringRide && isAllowed(item, needs)).slice(0, MAX_MEAL_IDEAS).map(({ name }) => name);

/** Sumber karbo untuk makan besar: jauh sebelum atau setelah ride. */
export const suggestMeals = (curated: FuelItem[], needs: FoodNeeds): string[] => pickIdeas(curated, needs, false);

/** Makan sebelum ride sesuai jam gowes (FR-FUE-02); tanpa angka. */
export function suggestPreRide(rideMinutes: number, curated: FuelItem[], needs: FoodNeeds): { kind: "camilan" | "makan"; ideas: string[] } {
  const isEarly = rideMinutes < EARLY_RIDE_BEFORE_MIN;
  return { kind: isEarly ? "camilan" : "makan", ideas: pickIdeas(curated, needs, isEarly) };
}
