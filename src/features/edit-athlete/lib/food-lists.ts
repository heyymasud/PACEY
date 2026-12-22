export const COMMON_ALLERGIES = [
  { value: "kacang", label: "Kacang" },
  { value: "gluten", label: "Gluten" },
  { value: "susu", label: "Susu" },
  { value: "telur", label: "Telur" },
  { value: "seafood", label: "Seafood" },
  { value: "kedelai", label: "Kedelai" },
];

export const splitList = (text: string) => text.split(",").map((item) => item.trim()).filter(Boolean);
export const joinList = (items: string[]) => items.join(", ");

/** Alergi umum tampil sebagai centang, sisanya kembali ke isian bebas. */
export function splitAllergies(allergies: string[]) {
  const isCommon = (item: string) => COMMON_ALLERGIES.some((allergy) => allergy.value === item);
  return { common: allergies.filter(isCommon), other: joinList(allergies.filter((item) => !isCommon(item))) };
}

/** "70,5" → 70.5; kosong atau bukan angka → NaN (menjadi null di JSON dan ditolak server dengan pesan field). */
export const toNumber = (text: string) => (text.trim() ? Number(text.replace(",", ".")) : NaN);
