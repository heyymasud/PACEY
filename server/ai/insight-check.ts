// Pemeriksa kalimat ulasan AI terhadap fakta mesin aturan (BR-FUE-03, AC-INS-06, NFR-AIS-01).
// ponytail: daftar kata, jadi pernyataan salah dengan kata lain bisa lolos; label besarnya tetap dari mesin aturan. Bila sering terjadi, "assessment" ditulis mesin aturan saja.
import type { Label } from "../rules/compliance";
import { type InsightFacts, type InsightText, WARM_UP } from "../rules/insight";
import { buildInsightPrompt, isZoneJudged } from "./insight-prompt";

/** Perbandingan dengan ride serupa selalu ditulis mesin aturan. */
export type InsightSections = Omit<InsightText, "comparison">;
export type InsightDraft = InsightSections & { label: Label | null };
export const SECTIONS = ["assessment", "good", "improve"] as const satisfies (keyof InsightSections)[];

/** "21,3" dan "21.3" sama. */
const numbersIn = (value: string) => (value.match(/\d+(?:[.,]\d+)?/g) ?? []).map((number) => Number(number.replace(",", ".")));

/** Kata penilaian hanya milik label dari mesin aturan. "sebagian besar waktu" adalah jumlah, bukan penilaian. */
const PARTIAL_WORD = /\bsebagian\b(?!\s(?:besar|kecil)\b)/i;
const MATCH_WORD = /\bsesuai\b/i;
const NOT_MATCHING = /\b(?:belum|tidak|kurang)\s(?:\w+\s)?sesuai\b/i;
/** Tujuan ("supaya waktunya terpenuhi") bukan pernyataan hasil. */
const NOT_GOAL = "(?<!\\b(?:supaya|agar|biar|untuk|kalau|bila|jika)\\b[^.!?,]{0,40})";
const NOT_NEGATED = "(?<!\\b(?:belum|tidak|kurang|hanya|baru)\\s(?:\\w+\\s)?)";
const FULFILLED = new RegExp(`${NOT_GOAL}${NOT_NEGATED}\\b(?:terpenuhi|memenuhi|tercapai|tuntas|mencapai target|cocok dengan rencana|menyelesaikan\\s(?:\\w+\\s){0,2}(?:rencana|target)\\w*|(?:waktu|durasi)\\w*\\s(?:\\w+\\s)?penuh)\\b`, "i");
const TOO_SHORT = /\b(?:waktu|durasi)\w*\s(?:(?!terpenuhi|penuh|cukup)\w+\s){0,2}(?:kurang(?!\s(?:\w+\s)?(?:di|dalam|pada)\s(?:zona|blok))|(?:belum|tidak)\s(?:\w+\s)?(?:terpenuhi|memenuhi|tercapai))\b/i;
const HEART_RATE = /\b(?:zona\w*|detak\w*|denyut\w*|jantung\w*|nadi\w*|hr)\b/i;
/** Saran memasang sensor bukan penilaian detak jantung. */
const SENSOR_ADVICE = /[^.!?]*\b(?:sensor|chest strap|sabuk dada)\b[^.!?]*/gi;
const CALM_HEART = new RegExp(`${NOT_GOAL}\\bjantung\\w*\\s(?:(?!belum|tidak|kurang)\\w+\\s){0,2}(?:terjaga|santai|stabil)\\b`, "i");
const ZONE_REACHED = new RegExp(`${NOT_GOAL}\\bzona\\w*\\s(?:(?!belum|tidak|kurang|baru|hanya)\\w+\\s){0,2}(?:terpenuhi|tercapai|terjaga)\\b`, "i");
const BELOW_ZONE = /\bdi bawah zona\b/i;
/** AI tidak tahu kapan ulasannya dibaca. */
const YESTERDAY = /\bkemarin\b/i;
const NUMBER_WORD = /\b(?:setengah|se|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus)\s*(?:setengah\s)?(?:jam|menit|km|kilometer|persen)\b/i;
/** Hanya bila jadwalnya sendiri yang diubah: "pindah ke gigi ringan di sesi berikutnya" tetap boleh. */
const SCHEDULE_CHANGE = new RegExp([
  "\\b(?:ganti|mengganti|ubah|mengubah|geser|menggeser|pindahkan|memindahkan|batalkan|membatalkan|lewati|melewati|lewatkan)\\s(?:\\w+\\s)?(?:jadwal|program|sesi|latihan)\\w*",
  "\\b(?:jadwal|program|sesi|latihan)\\w*\\s(?:\\w+\\s){0,3}(?:diganti|diubah|berubah|digeser|dipindah(?:kan)?|dibatalkan|dilewati|dihapus)\\b",
  "\\b(?:besok|lusa)\\b[^.!?]{0,20}\\bistirahat\\b",
].join("|"), "i");
const HARDER = /\bgigi\s(?:\w+\s){0,2}(?:tinggi|berat|besar)\b|\blebih (?:cepat|kencang|kuat|keras|ngebut)\b|\b(?:tingkatkan|naikkan) (?:kecepatan|usaha|intensitas|tenaga|laju)\w*/i;
const SECOND_ADVICE = /[\n\r;•]|\b(?:selain itu|yang kedua|juga (?:coba|usahakan|pastikan)|lalu coba)\b|^\s*(?:[-*]|\d+[.)])/i;
const INVENTED_UNIT = /\d\s*(?:kg|kilogram|bpm|watt?|kkal)\b/i;
const ZONE_NUMBER = /\bzona\s+[1-5]\b/gi;
const FOOD_OR_MEDICAL = /\b(?:\w*makan\w*|karbo\w*|kalori|kkal|kcal|protein|gula|gel|pisang|nasi|roti|kurma|madu|elektrolit|isotonik|suplemen|obat\w*|diagnos\w*|penyakit\w*)\b/i;
const MAX_IMPROVE_SENTENCES = 2;

/** Angkanya benar tetapi satuannya tertukar ("25 kilometer" untuk ride 25 menit). */
function findSwappedUnits(all: string, facts: InsightFacts): string[] {
  const { session, ride, day } = facts;
  const minutes = [ride.minutes, ...(ride.zoneMin ?? []), ...day.flatMap((row) => [row.minutes, row.gapMin, row.gapMin === null ? null : row.gapMin % 60, row.aboveZoneMin]),
    ...(session ? [session.planMin, session.riddenMin, session.planMin - session.riddenMin] : [])];
  const gapHours = day.flatMap(({ gapMin }) => (gapMin === null ? [] : [Math.floor(gapMin / 60)]));
  const units: [RegExp, (number | null | undefined)[]][] = [[/(\d+(?:[.,]\d+)?)\s*(?:km|kilometer)\b/gi, [ride.km]], [/(\d+(?:[.,]\d+)?)\s*(?:%|persen)/gi, [session?.zonePct]], [/(\d+(?:[.,]\d+)?)\s*menit\b/gi, minutes], [/(\d+(?:[.,]\d+)?)\s*jam\b/gi, gapHours]];
  return units.flatMap(([pattern, known]) => [...all.matchAll(pattern)].filter(([, number = ""]) => !known.includes(numbersIn(number)[0])).map(([match]) => match));
}

function findSectionProblems(section: keyof InsightSections, raw: string, facts: InsightFacts): string[] {
  const text = raw.replaceAll(WARM_UP, "");
  const { session } = facts;
  const isTooHard = session?.zoneOk === false && !session.hard;
  // Nama kunci zona_1…5 bukan angka fakta; nomor zona di kalimat selalu boleh.
  const allowed = new Set(numbersIn(buildInsightPrompt(facts).replace(/zona_\d/g, "")));
  const unknown = numbersIn(text.replace(ZONE_NUMBER, "")).filter((number) => !allowed.has(number));
  const swapped = findSwappedUnits(text, facts);
  const checks: [boolean, string][] = [
    [PARTIAL_WORD.test(text), 'jangan menulis "sebagian" sebagai penilaian'],
    [MATCH_WORD.test(text) && (session?.label !== "sesuai" || NOT_MATCHING.test(text)), 'jangan menulis kata "sesuai"'],
    [session?.durationOk === false && FULFILLED.test(text), "waktunya kurang dari rencana, jangan menulis terpenuhi atau tercapai"],
    [session?.durationOk === true && TOO_SHORT.test(text), "waktunya terpenuhi, jangan menulis kurang"],
    [!isZoneJudged(facts) && HEART_RATE.test(section === "improve" ? text.replace(SENSOR_ADVICE, "") : text), "zona tidak dinilai, jangan menyebut zona atau detak jantung"],
    [isTooHard && CALM_HEART.test(text), "detak jantungnya terlalu lama di atas zona target, jangan menulis terjaga atau santai"],
    [isTooHard && BELOW_ZONE.test(text), "ride-nya di atas zona target, bukan di bawah"],
    [session?.zoneOk === false && ZONE_REACHED.test(text), "zona targetnya belum terpenuhi, jangan menulis tercapai"],
    [YESTERDAY.test(text), 'tulis "ride ini" atau "hari itu", bukan "kemarin"'],
    [NUMBER_WORD.test(text), "tulis durasi dan jarak dengan angka dari fakta, jangan dieja"],
    [SCHEDULE_CHANGE.test(text), "jangan menulis perubahan jadwal, sesi, atau program"],
    [unknown.length > 0, `angka ini tidak ada di fakta: ${unknown.join(", ")}`],
    [swapped.length > 0, `angka dan satuannya tidak cocok dengan fakta: ${swapped.join(", ")}`],
    [INVENTED_UNIT.test(text), "jangan menulis kg, bpm, atau watt"],
    [FOOD_OR_MEDICAL.test(text), "jangan membahas makanan, obat, atau penyakit"],
  ];
  return checks.flatMap(([isProblem, message]) => (isProblem ? [message] : []));
}

function findAdviceProblems(improve: string, { session }: InsightFacts): string[] {
  const isTooHard = session?.zoneOk === false && !session.hard;
  const isSingle = !SECOND_ADVICE.test(improve) && improve.split(/[.!?]+(?:\s|$)/).filter(Boolean).length <= MAX_IMPROVE_SENTENCES;
  return [
    ...(isTooHard && HARDER.test(improve) ? ["ride-nya terlalu berat, improve harus menyarankan lebih pelan atau gigi lebih ringan"] : []),
    ...(isSingle ? [] : ["improve harus tepat satu saran, maksimal 2 kalimat"]),
  ];
}

/** Masalah per bagian, supaya bagian yang benar tidak ikut dibuang. Label salah → semua bagian ditolak: AI menulis untuk hasil yang lain. */
export function findInsightProblems(draft: InsightDraft, facts: InsightFacts): Record<keyof InsightSections, string[]> {
  const label = facts.session?.label ?? null;
  const wrongLabel = draft.label === label ? [] : [`label harus ${label ?? "null"}`];
  const check = (section: keyof InsightSections) => [...wrongLabel, ...findSectionProblems(section, draft[section], facts)];
  return { assessment: check("assessment"), good: check("good"), improve: [...check("improve"), ...findAdviceProblems(draft.improve, facts)] };
}
