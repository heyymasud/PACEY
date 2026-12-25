// Pertanyaan makan dan minum yang jawabannya tidak boleh bergantung pada AI: pantangan dan kondisi medis (BR-FUE-05, BR-FUE-06). Fungsi murni.
// ponytail: daftar kata, jadi produk yang bahannya tidak tersurat di namanya bisa lolos; prompt tetap meminta AI menyuruh membaca kemasan.
import { t } from "../i18n";
import { FOOD_WORDS, includesFood } from "./chat-guard";

const EATING = /\b(?:(?:di)?minum\w*|(?:di)?makan\w*|jajan\w*|ngemil|nyemil|cemilan|camilan|sarapan|suplemen|jamu|drink\w*|eat\w*|snack\w*|breakfast|supplements?)\b/i;
const JUDGES = /\b(?:boleh|oke|ok|gimana|bagaimana|bagus|aman|cocok|gapapa|gpp|mending|enak|sehat|can i|may i|should i|okay|good|safe|fine|healthy|how about)\b/i;
const OTHER_TOPIC = /\b(?:kenapa|mengapa|knp|latihan\w*|sesi\w*|jadwal\w*|detak|hr|why|training|sessions?|schedule|heart)\b/i;
const CHANGES_PROGRAM = /\b(?:geser|pindah|tukar|ganti|jeda|move|swap|reschedule|pause)\w*\b/i;
/** Tepat di depan nama makanannya: dihindari, bukan ditanyakan. */
const AVOIDED_BEFORE = /\b(?:alergi|pantangan|hindari|menghindari|tanpa|selain|pengganti|kecuali|allergic to|avoid|avoiding|without|except|besides|instead of|other than|no|(?:can t|cannot|don t|do not|not)(?: (?:eat|drink|have|like))+|(?:nggak|ngga|enggak|gak|ga|tidak|jangan)(?: (?:minum|makan|suka|bisa|boleh))*)(?: (?:minum|makan))? $/;
const PAIN = /\b(?:nyeri|sakit|ngilu|linu|bengkak|cedera|cidera|pegal|kram|pain|hurt|ach(?:e|ing)|sore|swoll|swell|injur|cramp)\w*\b/i;

const mentionsFood = (message: string) => EATING.test(message) || FOOD_WORDS.some((food) => includesFood(message, food));
export const asksAboutFood = (message: string): boolean => mentionsFood(message) && !CHANGES_PROGRAM.test(message) && (JUDGES.test(message) || /\?|\bapa\b/i.test(message));

/** Setidaknya satu penyebutan yang tidak sedang dihindari. "Alergi kacang, boleh makan selai kacang?" tetap menanyakannya. */
function isWanted(message: string, food: string): boolean {
  const parts = ` ${message.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim()} `.split(new RegExp(`(?<= )${food.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim()}(?:nya)?(?= )`, "u"));
  return parts.slice(0, -1).some((before) => !AVOIDED_BEFORE.test(before));
}

/** Makanan terlarang yang ditanyakan pengguna, atau null. */
export function findAvoidedFood(message: string, forbiddenFoods: string[]): string | null {
  if (CHANGES_PROGRAM.test(message)) return null;
  if (!JUDGES.test(message) && (!message.includes("?") || OTHER_TOPIC.test(message))) return null;
  return forbiddenFoods.find((food) => includesFood(message, food) && isWanted(message, food)) ?? null;
}

/** Kalimat AI yang tetap dikirim saat makanannya dipantang: hanya pertanyaan lanjutan soal nyeri di pesan yang sama. */
export const keepsPainQuestion = (message: string, sentence: string, food: string): boolean =>
  PAIN.test(message) && sentence.includes("?") && !JUDGES.test(sentence) && !includesFood(sentence, food);

export const sayAvoided = (food: string): string => t("Sebaiknya jangan: {food} tidak cocok, atau belum pasti cocok, dengan pantangan di profilmu. Pilih dari stok fueling-mu yang sudah lolos pantanganmu.", { food });
export const ASK_DOCTOR = "Karena kamu punya kondisi medis, tanyakan dulu ke dokter sebelum meminum atau memakannya.";
