export const COMMON_ALLERGIES = [
  { value: "kacang", label: "Kacang" },
  { value: "gluten", label: "Gluten" },
  { value: "susu", label: "Susu" },
  { value: "telur", label: "Telur" },
  { value: "seafood", label: "Seafood" },
  { value: "kedelai", label: "Kedelai" },
];

const VEGETARIAN = "vegetarian";
/** Selain vegetarian, nilainya disimpan bersama pantangan lain. */
export const DIETS = [
  { value: VEGETARIAN, label: "Vegetarian" },
  { value: "halal", label: "Halal saja" },
  { value: "kafein", label: "Tanpa kafein" },
];

export const splitList = (text: string) => text.split(",").map((item) => item.trim()).filter(Boolean);

type FoodProfile = { vegetarian: boolean; allergies: string[]; foodRestrictions: string[] };
export type FoodChoices = { diets: string[]; allergies: string[]; others: string[] };

/** Pilihan umum tampil sebagai centang, sisanya sebagai isian bebas. */
export function toFoodChoices({ vegetarian, allergies, foodRestrictions }: FoodProfile): FoodChoices {
  const isAllergy = (item: string) => COMMON_ALLERGIES.some(({ value }) => value === item);
  const isDiet = (item: string) => DIETS.some(({ value }) => value === item);
  const all = [...new Set([...allergies, ...foodRestrictions])];
  return {
    diets: [...(vegetarian || all.includes(VEGETARIAN) ? [VEGETARIAN] : []), ...all.filter((item) => isDiet(item) && item !== VEGETARIAN)],
    allergies: all.filter(isAllergy),
    others: all.filter((item) => !isAllergy(item) && !isDiet(item)),
  };
}

/** `draft` = isian yang belum sempat ditambahkan; tetap ikut tersimpan. */
export const toFoodProfile = ({ diets, allergies, others }: FoodChoices, draft: string): FoodProfile => ({
  vegetarian: diets.includes(VEGETARIAN),
  allergies,
  foodRestrictions: addOthers([...diets.filter((diet) => diet !== VEGETARIAN), ...others], draft),
});

/** Tanpa ganda; koma tetap memisahkan bila pengguna mengetik beberapa sekaligus. */
export const addOthers = (others: string[], text: string): string[] => [...new Set([...others, ...splitList(text.toLowerCase())])];

/** "70,5" → 70.5; kosong atau bukan angka → NaN (menjadi null di JSON dan ditolak server dengan pesan field). */
export const toNumber = (text: string) => (text.trim() ? Number(text.replace(",", ".")) : NaN);
