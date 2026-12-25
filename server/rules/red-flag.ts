// Detektor bendera merah, berjalan sebelum LLM (BR-SAF-03, EC-CHT-02; arsitektur § 3.3d). Fungsi murni.
// ponytail: pola kata + jarak ketik 1 huruf, jadi kiasan yang tidak ada di daftar bisa lolos; jaring keduanya tool report_red_flag. Tambah istilah di config saf.red_flag_terms.

export type RedFlagTerms = { jelas: string[]; ragu: string[]; abaikan: string[] };
/** jelas = kunci sekarang; ragu = tanya pengguna dulu, tanpa AI. */
export type RedFlag = "jelas" | "ragu" | null;

type Token = { word: string; clause: number };
type Hit = { start: number; end: number };

/** Jarak terjauh dua kata dalam satu pola. */
const WINDOW = 5;
const MIN_FUZZY_LENGTH = 5;
const NOT = "tidak";
const ALIASES: Record<string, string> = Object.fromEntries([
  [NOT, "nggak ngga enggak engga gak ga gk g tdk tak ndak nda kagak kaga bukan bkn tanpa belum blm no not without never don dont doesn doesnt didn didnt isn isnt wasn wasnt haven havent hasn hasnt"],
  ["sakit", "skt skit sakt sakid atit"], ["nyeri", "nyri nyer"], ["dada", "dda dadda dad"], ["napas", "nafas npas nfas"], ["bernapas", "bernafas"], ["pingsan", "pinsan"],
  ["kliyengan", "keleyengan kleyengan"], ["berdebar", "deg2an"], ["mau", "mo"], ["bisa", "bs bsa"],
].flatMap(([to = "", from = ""]) => from.split(" ").map((word) => [word, to])));
/** Dua kata yang biasa ditulis menyatu. */
const JOINED: [RegExp, string][] = [[/\bg(?:a|k|ak|e)?b(?:i?sa|s)\b/g, "tidak bisa"], [/\b(sakit|nyeri|sesak)dada/g, "$1 dada"]];
/** Kata biasa yang hanya beda satu huruf dari istilah gejala. */
const REAL_WORDS = ["sejak", "megah", "lambung", "lumbung", "kuning", "sabar", "sandar", "genap", "barat", "sudah", "kurang", "gelas", "gelar", "beras", "panah", "sesat", "sesuk", "sesaat", "sesal", "semak", "serak", "berdebat", "pinggan", "sakti",
  "cheat", "chess", "chests", "heat", "hear", "heard", "grasping", "breath", "racing"];
/** Kata di antara negasi dan gejalanya: "nggak ada rasa nyeri". */
const FILLERS = ["ada", "merasa", "merasakan", "ngerasa", "ngerasain", "terasa", "rasa", "lagi", "sampai", "pernah", "yang", "kok",
  "t", "have", "had", "any", "a", "the", "my", "in", "feel", "feeling", "felt", "really", "actually", "been", "ever"];
const SUFFIX = /(?:ku|nya|mu)$/;

/** Satu huruf hilang, lebih, salah, atau tertukar; huruf pertama harus benar. */
function isOneTypoAway(a: string, b: string): boolean {
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

function isSame(word: string, term: string): boolean {
  if (word === term) return true;
  return term.length >= MIN_FUZZY_LENGTH && !REAL_WORDS.includes(word) && isOneTypoAway(word, term);
}

function normalize(raw: string): string {
  const word = raw.replace(/([a-z])\1{2,}/g, "$1");
  const known = ALIASES[word];
  if (known) return known;
  const stem = word.length > 5 || /^dd?a/.test(word) ? word.replace(SUFFIX, "") : word;
  return ALIASES[stem] ?? stem;
}

function tokenize(text: string): Token[] {
  const plain = JOINED.reduce((joined, [pattern, words]) => joined.replace(pattern, words), text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, ""));
  const clauses = plain.split(/[,.;:!?\n()]+|\b(?:tapi|tetapi|cuma|namun|but)\b/);
  return clauses.flatMap((clause, i) => (clause.match(/[a-z]+(?:2an)?/g) ?? []).map((raw) => ({ word: normalize(raw), clause: i })));
}

function findPhrase(tokens: Token[], phrase: string): Hit[] {
  const words = phrase.split(" ");
  return tokens.flatMap((_, start) => (words.every((term, i) => { const token = tokens[start + i]; return token !== undefined && isSame(token.word, term); }) ? [{ start, end: start + words.length - 1 }] : []));
}

/** Negasi tepat sebelum gejalanya, dalam anak kalimat yang sama. */
function isNegated(tokens: Token[], { start }: Hit): boolean {
  let i = start - 1;
  while (FILLERS.includes(tokens[i]?.word ?? "")) i--;
  return tokens[i]?.word === NOT && tokens[i]?.clause === tokens[start]?.clause;
}

function matchPattern(tokens: Token[], pattern: string): RedFlag {
  const [first = [], second] = pattern.split(" + ").map((group) => group.split("|").flatMap((phrase) => findPhrase(tokens, phrase)));
  if (!second) return first.length === 0 ? null : first.every((hit) => isNegated(tokens, hit)) ? "ragu" : "jelas";
  const pairs = first.flatMap((a) => second.filter((b) => (b.start > a.end || a.start > b.end) && Math.max(a.start, b.start) - Math.min(a.end, b.end) <= WINDOW).map((b) => [a, b] as const));
  if (pairs.length === 0) return null;
  // Terpisah koma bisa berarti keluhan lain ("dada aman, kaki sakit"): ditanyakan, tidak langsung mengunci.
  const isClear = pairs.some(([a, b]) => tokens[a.start]?.clause === tokens[b.start]?.clause && !isNegated(tokens, a) && !isNegated(tokens, b));
  return isClear ? "jelas" : "ragu";
}

export function detectRedFlag(text: string, { jelas, ragu, abaikan }: RedFlagTerms): RedFlag {
  const all = tokenize(text);
  const ignored = new Set(abaikan.flatMap((phrase) => findPhrase(all, phrase)).flatMap(({ start, end }) => [start, end]));
  const tokens = all.filter((_, i) => !ignored.has(i));
  const results = jelas.map((pattern) => matchPattern(tokens, pattern));
  if (results.includes("jelas")) return "jelas";
  return results.includes("ragu") || ragu.some((pattern) => matchPattern(tokens, pattern) !== null) ? "ragu" : null;
}
