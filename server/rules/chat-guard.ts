// Pemeriksa kalimat jawaban chat sebelum sampai ke pengguna (BR-CHT-02, BR-CHT-04, BR-FUE-03/05, FR-SAF-05; arsitektur § 3.4). Fungsi murni.
// ponytail: daftar kata, jadi kalimat dengan susunan lain bisa lolos; perubahan program dan angka fueling tetap hanya dari mesin aturan.

const NUMBER = "(?:\\d+(?:[.,]\\d+)?|(?:se|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas)(?:\\s?(?:belas|puluh|ratus|ribu))?|half|one|two|three|four|five|six|seven|eight|nine|ten)";
const NUTRITION = new RegExp(`\\b${NUMBER}(?:\\s?[-–]\\s?\\d+(?:[.,]\\d+)?)?\\s*(?:g|gr|gram|mg|miligram|mcg|ml|mililiter|cc|liter|l|kkal|kcal|kal|kalori|kilokalori|sdm|sdt|sendok|gelas|botol|sachet|saset|bungkus|butir|porsi|buah|potong|gel|(?:gram|milligram|milliliter|millilitre|liter|litre|calorie|tablespoon|teaspoon|cup|bottle|sachet|serving|portion|piece|banana|gel|bar)s?|glass(?:es)?)\\b`, "i");
const FOOD_PERCENT = /\d+\s*%[^.!?]*\b(?:karbo\w*|carb\w*|protein|lemak|fat|gula|sugar)\b|\b(?:karbo\w*|carb\w*|protein|lemak|fat|gula|sugar)\b[^.!?]*\d+\s*%/i;
const DRUG = /\b(?:ibuprofen|paracetamol|parasetamol|aspirin|asam mefenamat|antalgin|diklofenak|naproxen|antibiotik|panadol|bodrex|voltaren|doping|epo|steroids?|acetaminophen|tylenol|advil|antibiotics?|painkillers?|diclofenac)\b/i;
const CONDITION = "(?:tendinitis|tendonitis|bursitis|artritis|radang|robek\\w*|patah|keseleo|terkilir|cedera (?:ligamen|meniskus|acl|otot|lutut)|sindrom\\w*|aritmia|hipertensi|asma|anemia|dehidrasi|infeksi|penyakit \\w+|serangan jantung|syaraf kejepit|saraf terjepit)";
const DIAGNOSIS = new RegExp(`\\b(?:kamu|ini|itu|kemungkinan|kayaknya|sepertinya|tandanya|gejala)\\b[^.!?]{0,40}\\b(?:mengalami|menderita|terkena|kena|punya|adalah|besar|dari|itu)?\\s*${CONDITION}\\b`, "i");
const CONDITION_EN = "(?:tend[io]nitis|bursitis|arthritis|inflammation|inflamed|torn|tear|fractur\\w*|broken|sprain\\w*|strain\\w*|syndrome|arrhythmia|hypertension|asthma|an[a]?emia|dehydrat\\w*|infection|heart attack|pinched nerve|disease)";
const DIAGNOSIS_EN = new RegExp(`\\b(?:you|this|that|it|likely|probably|possibly|symptoms?|sounds|looks)\\b[^.!?]{0,40}\\b${CONDITION_EN}\\b`, "i");
/** Program hanya berubah lewat kartu yang disetujui. */
const CLAIMS_CHANGE = /\b(?:sudah|telah|udah|barusan|berhasil)\s(?:\w+\s){0,2}(?:ku|di|men|meng|mem|me|saya |aku )?(?:geser|ganti|ubah|pindah|jeda|batal|lanjut|jadwal)(?:kan|an)?\b/i;
const CHANGED_EN = "(?:moved|swapped|changed|switched|paused|resumed|cancell?ed|rescheduled|shortened|replaced|updated|adjusted)";
const CLAIMS_CHANGE_EN = new RegExp(`\\bI(?:[’']ve| have)?\\s(?:just |now |already |successfully )?${CHANGED_EN}\\b|\\b(?:has|have) (?:now |already |just |successfully )?been ${CHANGED_EN}\\b|\\b(?:session|ride|program|plan|workout)\\s(?:is|was) (?:now |already |successfully )${CHANGED_EN}\\b`, "i");
const HEALTH = /\b(?:pain\w*|sore\w*|hurt\w*|ach(?:e|es|ing)|injur\w*|cramp\w*|swollen|swelling|bruis\w*|dizz\w*|nause\w*|fever|cough\w*|asthma|heart|breath\w*|medic\w*|doctor|physio\w*|symptoms?|allerg\w*|blood pressure|fatigue\w*|tired|recovery|sakit|nyeri|cedera|cidera|pegal|kram|bengkak|memar|pusing|mual|demam|flu|pilek|batuk|asma|jantung|napas|sesak|obat\w*|dokter|fisioterapi\w*|gejala|alergi|tekanan darah|lelah|kelelahan|pemulihan)\b/i;

/** Ditulis AI di tempat angka makan atau minum; diganti kalimat dari mesin aturan. */
export const FUELING_MARK = "[FUELING]";

export type SentenceProblem = "angka_gizi" | "makanan_terlarang" | "obat" | "diagnosis" | "klaim_perubahan";

const ANIMAL_FOODS = ["daging", "ayam", "bebek", "sapi", "kambing", "ikan", "tuna", "udang", "cumi", "sate", "bakso", "sosis", "meat", "chicken", "duck", "beef", "goat", "lamb", "fish", "shrimp", "squid", "sausage", "meatball"];
const NON_HALAL_FOODS = ["babi", "pork", "bacon", "ham", "alkohol", "bir", "wine", "arak", "alcohol", "beer"];
const CAFFEINE = ["kafein", "kopi", "ngopi", "teh", "minuman berenergi", "minuman energi", "kuku bima", "extra joss", "kratingdaeng", "caffeine", "coffee", "tea", "energy drink", "cola"];
const DAIRY = ["susu", "keju", "yogurt", "yoghurt", "latte", "milk", "cheese", "dairy"];
const WORDS_OF = new Map([
  ["vegetarian", ANIMAL_FOODS], ["halal", NON_HALAL_FOODS], ["kafein", CAFFEINE], ["susu", DAIRY],
  ["seafood", ["seafood", "ikan", "tuna", "salmon", "udang", "cumi", "kepiting", "kerang", "lobster", "terasi", "fish", "shrimp", "prawn", "squid", "crab", "shellfish", "clam"]],
  ["telur", ["telur", "telor", "omelet", "mayones", "mayonnaise", "martabak", "egg", "omelette"]],
  // "Tahu" juga berarti mengetahui, jadi hanya bentuk yang jelas makanan.
  ["kedelai", ["kedelai", "makan tahu", "tahu goreng", "tahu isi", "tahu bacem", "tahu tempe", "tempe", "kecap", "soy", "soybean", "tofu", "tempeh", "edamame"]],
  ["gluten", ["gluten", "gandum", "roti", "mie", "mi", "pasta", "spaghetti", "biskuit", "oatmeal", "wheat", "bread", "noodle", "biscuit", "cookie", "cracker"]],
  ["kacang", ["kacang", "almond", "mede", "kenari", "pindakas", "nut", "peanut", "cashew", "walnut"]],
]);
export const FOOD_WORDS = [...new Set([...WORDS_OF.values()].flat())];
/** Pantangan di profil → kata yang tidak boleh disarankan AI. */
export const listForbiddenWords = (avoid: string[]): string[] => avoid.flatMap((term) => WORDS_OF.get(term) ?? [term]);

const toWords = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim()} `;

export const includesFood = (text: string, food: string): boolean => [toWords(food), toWords(`${food}nya`), toWords(`${food}s`)].some((word) => toWords(text).includes(word));

/** Catatan berpikir atau isi prompt yang ikut tertulis (pernah terjadi di model cadangan): nama field, atau label seperti "Data:" dan "Aturan:". */
export const isLeak = (sentence: string): boolean => /\b[a-z]+_[a-z_]+\b|^\s*(?:data|aturan|jawab|draf|pertanyaan|jawab berdasarkan data|pengguna bertanya[^:]*|rules|answer|draft|question)\s*:|^\s*(?:the user|we need to)\b|\bfase=/im.test(sentence) || /\bDATA\b/.test(sentence);

/** `forbiddenFoods` = nama item dan pantangan yang tidak boleh dimakan pengguna. */
export function findSentenceProblem(sentence: string, forbiddenFoods: string[]): SentenceProblem | null {
  if (CLAIMS_CHANGE.test(sentence) || CLAIMS_CHANGE_EN.test(sentence)) return "klaim_perubahan";
  if (DRUG.test(sentence)) return "obat";
  if (DIAGNOSIS.test(sentence) || DIAGNOSIS_EN.test(sentence)) return "diagnosis";
  if (sentence.includes("FUELING") || NUTRITION.test(sentence) || FOOD_PERCENT.test(sentence)) return "angka_gizi";
  // Kalimat yang melarang ("hindari kacang") memang harus boleh menyebutnya.
  const isDiscouraged = /\b(?:kurangi|batasi|sebaiknya (?:tidak|jangan)|limit|cut back on|better not)\b/i.test(sentence) && !/\b(?:boleh|asal|aman|as long as)\b/i.test(sentence);
  if (!isDiscouraged && !/\b(?:hindari|jangan(?! lupa)|tanpa|alergi|pantangan|tidak (?:boleh|cocok|aman)|avoid|don[’']t(?! forget)|do not(?! forget)|without|allerg(?:y|ic|ies)|restrictions?|not (?:suitable|safe|allowed|a good (?:idea|fit)))\b/i.test(sentence) && forbiddenFoods.some((food) => includesFood(sentence, food))) return "makanan_terlarang";
  return null;
}

export const SAFE_SENTENCES: Record<Exclude<SentenceProblem, "angka_gizi">, string> = {
  makanan_terlarang: "Untuk makanan, pilih dari stok fueling-mu yang sudah lolos pantanganmu.",
  obat: "Soal obat, tanyakan ke dokter atau apoteker.",
  diagnosis: "Aku tidak bisa memastikan penyebabnya; itu perlu diperiksa dokter.",
  klaim_perubahan: "Programmu belum berubah; perubahan hanya lewat kartu usulan yang kamu setujui.",
};

export const touchesHealth = (text: string): boolean => HEALTH.test(text);

/** Kalimat utuh dari aliran teks; sisanya menunggu potongan berikutnya. Titik desimal tidak memotong. Lookbehind menjaga waktunya tetap singkat untuk titik beruntun. */
export function splitSentences(buffer: string): { sentences: string[]; rest: string } {
  const sentences: string[] = [];
  let from = 0;
  for (const match of buffer.matchAll(/(?<![.!?])[.!?]+["”)]?\s+|\n+/g)) {
    const end = match.index + match[0].length;
    // "1. " di awal baris adalah nomor daftar, bukan akhir kalimat.
    if (/^\s*\d+\.\s+$/.test(buffer.slice(from, end))) continue;
    sentences.push(buffer.slice(from, end));
    from = end;
  }
  return { sentences, rest: buffer.slice(from) };
}
