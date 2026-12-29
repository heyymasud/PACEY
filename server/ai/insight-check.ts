// Pemeriksa kalimat ulasan AI terhadap fakta mesin aturan (BR-FUE-03, AC-INS-06, NFR-AIS-01).
// ponytail: daftar kata, jadi pernyataan salah dengan kata lain bisa lolos; label besarnya tetap dari mesin aturan. Bila sering terjadi, "assessment" ditulis mesin aturan saja.
import type { Label } from "../rules/compliance";
import { type InsightFacts, type InsightText, WARM_UP } from "../rules/insight";
import { buildInsightPrompt, isZoneJudged, isZoneTold } from "./insight-prompt";

/** Perbandingan dengan ride serupa selalu ditulis mesin aturan. */
export type InsightSections = Omit<InsightText, "comparison">;
export type InsightDraft = InsightSections & { label: Label | null };
export const SECTIONS = ["assessment", "good", "improve"] as const satisfies (keyof InsightSections)[];

/** "21,3" dan "21.3" sama. */
const numbersIn = (value: string) => (value.match(/\d+(?:[.,]\d+)?/g) ?? []).map((number) => Number(number.replace(",", ".")));

/** Kata penilaian hanya milik label dari mesin aturan. "sebagian besar waktu" adalah jumlah, bukan penilaian. */
const PARTIAL_WORD = /\bsebagian\b(?!\s(?:besar|kecil)\b)|\bpart(?:ly|ially|ial)\b/i;
const MATCH_WORD = /\bsesuai\b|\b(?:on plan|as planned|to plan|according to (?:the )?plan)\b|\bmatch(?:es|ed)? (?:the|your|that day[’']s) plan\b/i;
const NOT_MATCHING = /\b(?:belum|tidak|kurang)\s(?:\w+\s)?sesuai\b|\b(?:not|never|didn[’']t|wasn[’']t)\s(?:\w+\s){0,2}(?:on plan|as planned|to plan|match)\b|\boff plan\b/i;
/** Tujuan ("supaya waktunya terpenuhi") bukan pernyataan hasil. */
const NOT_GOAL = "(?<!\\b(?:supaya|agar|biar|untuk|kalau|bila|jika)\\b[^.!?,]{0,40})";
const NOT_NEGATED = "(?<!\\b(?:belum|tidak|kurang|hanya|baru)\\s(?:\\w+\\s)?)";
const FULFILLED = new RegExp(`${NOT_GOAL}${NOT_NEGATED}\\b(?:terpenuhi|memenuhi|tercapai|tuntas|mencapai target|cocok dengan rencana|menyelesaikan\\s(?:\\w+\\s){0,2}(?:rencana|target)\\w*|(?:waktu|durasi)\\w*\\s(?:\\w+\\s)?penuh)\\b`, "i");
/** Pola bahasa Inggris (BR-CHT-06): aturan yang sama, kata yang lain. */
const NOT_GOAL_EN = "(?<!\\b(?:to|so|if|when|until|unless|can|will|should)\\b[^.!?,]{0,40})";
const NOT_NEGATED_EN = "(?<!(?:\\b(?:not|never|almost|nearly|barely)|n[’']t)\\s(?:\\w+\\s)?)";
const FULFILLED_EN = new RegExp(`${NOT_GOAL_EN}${NOT_NEGATED_EN}\\b(?:met|reached|hit|completed|fulfilled|achieved|finished|covered)\\s(?:\\w+(?:[’']s)?\\s){0,3}(?:plan|planned|target|goal|time|duration)\\b`, "i");
const TOO_SHORT_EN = /\b(?:short of|shorter than|less than|under)\s(?:\w+(?:[’']s)?\s){0,2}(?:plan|planned|target(?! zone))\b|\b(?:time|duration|ride)\s(?:\w+\s){0,2}(?:too short|not long enough|fell short)\b/i;
const CALM_HEART_EN = new RegExp(`${NOT_GOAL_EN}\\b(?:heart rate|heart|pulse)\\s(?:(?!not|never|didn|wasn)\\w+\\s){0,2}(?:easy|calm|relaxed|steady|controlled|low|in check|in control|under control)\\b`, "i");
const ZONE_REACHED_EN = new RegExp(`${NOT_GOAL_EN}${NOT_NEGATED_EN}\\b(?:(?:stayed|kept|held|remained)\\s(?:(?!not|only)\\w+\\s){0,3}(?:in|inside|within)|reached|hit)\\s(?:the |your )?(?:\\w+ )?zone\\b(?![^.!?]*(?:%|percent|minutes))`, "i");
const TOO_SHORT = /\b(?:waktu|durasi)\w*\s(?:(?!terpenuhi|penuh|cukup)\w+\s){0,2}(?:kurang(?!\s(?:\w+\s)?(?:di|dalam|pada)\s(?:zona|blok))|(?:belum|tidak)\s(?:\w+\s)?(?:terpenuhi|memenuhi|tercapai))\b/i;
const HEART_RATE = /\b(?:zones?|heart|pulse|zona\w*|detak\w*|denyut\w*|jantung\w*|nadi\w*|hr)\b/i;
/** Saran memasang sensor bukan penilaian detak jantung. */
const SENSOR_ADVICE = /[^.!?]*\b(?:sensor|chest strap|sabuk dada)\b[^.!?]*/gi;
const CALM_HEART = new RegExp(`${NOT_GOAL}\\bjantung\\w*\\s(?:(?!belum|tidak|kurang)\\w+\\s){0,2}(?:terjaga|santai|stabil)\\b`, "i");
const ZONE_REACHED = new RegExp(`${NOT_GOAL}\\bzona\\w*\\s(?:(?!belum|tidak|kurang|baru|hanya)\\w+\\s){0,2}(?:terpenuhi|tercapai|terjaga)\\b`, "i");
const BELOW_ZONE = /\bdi bawah zona\b|\b(?:below|under) (?:the |your )?(?:\w+ )?zone\b/i;
/** AI tidak tahu kapan ulasannya dibaca. */
const YESTERDAY = /\b(?:kemarin|yesterday)\b/i;
const NUMBER_WORD = /\b(?:setengah|se|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus)\s*(?:setengah\s)?(?:jam|menit|km|kilometer|persen)\b|\b(?:half an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)[\s-](?:\w+[\s-])?(?:hours?|minutes?|kilomet(?:er|re)s?|km|percent)\b/i;
/** Hanya bila jadwalnya sendiri yang diubah: "pindah ke gigi ringan di sesi berikutnya" tetap boleh. */
const SCHEDULE_CHANGE = new RegExp([
  "\\b(?:ganti|mengganti|ubah|mengubah|geser|menggeser|pindahkan|memindahkan|batalkan|membatalkan|lewati|melewati|lewatkan)\\s(?:\\w+\\s)?(?:jadwal|program|sesi|latihan)\\w*",
  "\\b(?:jadwal|program|sesi|latihan)\\w*\\s(?:\\w+\\s){0,3}(?:diganti|diubah|berubah|digeser|dipindah(?:kan)?|dibatalkan|dilewati|dihapus)\\b",
  "\\b(?:besok|lusa)\\b[^.!?]{0,20}\\bistirahat\\b",
  "\\b(?:change|swap|move|skip|cancel|reschedule|postpone|replace)\\s(?:\\w+\\s){0,2}(?:schedule|program|plan|sessions?|workouts?|training)\\b",
  "\\b(?:schedule|program|plan|sessions?|workouts?)\\s(?:\\w+\\s){0,3}(?:changed|swapped|moved|cancell?ed|rescheduled|skipped|replaced)\\b",
  "\\btomorrow\\b[^.!?]{0,20}\\brest\\b|\\brest\\b[^.!?]{0,20}\\btomorrow\\b",
].join("|"), "i");
const HARDER = /\bgigi\s(?:\w+\s){0,2}(?:tinggi|berat|besar)\b|\blebih (?:cepat|kencang|kuat|keras|ngebut)\b|\b(?:tingkatkan|naikkan) (?:kecepatan|usaha|intensitas|tenaga|laju)\w*|\b(?:higher|harder|heavier|bigger) gear\b|\b(?:ride|go|pedal|push)\s(?:\w+\s)?(?:faster|harder)\b|\b(?:increase|raise|build)\s(?:\w+\s){0,2}(?:speed|effort|intensity|power|pace)\b/i;
const SECOND_ADVICE = /[\n\r;•]|\b(?:selain itu|yang kedua|juga (?:coba|usahakan|pastikan)|lalu coba|also (?:try|make sure|aim)|in addition|additionally|secondly|and then try)\b|^\s*(?:[-*]|\d+[.)])/i;
const INVENTED_UNIT = /\d\s*(?:kg|kilogram|bpm|watts?|kkal|kcal|pounds?|lbs?)\b/i;
const ZONE_NUMBER = /\bzon[ae]s?\s+[1-5]\b/gi;
/** Padanan Inggris WARM_UP. */
const WARM_UP_EN = /\bfirst 10 minutes\b/gi;
const FOOD_OR_MEDICAL = /\b(?:\w*makan\w*|karbo\w*|kalori|kkal|kcal|protein|gula|gel|pisang|nasi|roti|kurma|madu|elektrolit|isotonik|suplemen|obat\w*|diagnos\w*|penyakit\w*|eat\w*|foods?|carb\w*|calories?|sugar|bananas?|rice|bread|honey|electrolytes?|supplements?|medic\w*|diseases?|illness)\b/i;
const MAX_IMPROVE_SENTENCES = 2;

/** Rekaman rusak (BR-INS-06): menit yang terekam boleh diceritakan, tanpa menilai, tanpa berlaku untuk seluruh ride, dan tanpa mengisi bagian yang hilang. */
const JUDGED_HEART = new RegExp(`${NOT_GOAL}${NOT_GOAL_EN}\\b(?:target|terlalu|terjaga|terkendali|stabil|santai|tinggi|rendah|di (?:atas|bawah) zona|too|calm|steady|easy|controlled|high|low|kept|keeping|stayed|(?:above|below) (?:the |your )?(?:\\w+ )?zone)\\b`, "i");
const WHOLE_RIDE = /\b(?:sepanjang|seluruh|semua)\s(?:\w+\s)?(?:ride|gowes\w*|perjalanan|waktu\w*)\b|\b(?:throughout|all along|the whole time|the (?:whole|entire) ride)\b/i;
const RECORDED = /\b(?:terekam|terbaca|recorded|read)\b/i;
const PARTLY_RECORDED = /\b(?:terekam|terbaca)\s(?:hanya\s)?sebagian\b|\bsebagian\s(?:\w+\s)?(?:terekam|terbaca)\b|\bpart(?:ly|ially) (?:recorded|read)\b/gi;
const FILLED_GAP = /\b(?:hilang|kosong|sisa(?:nya)?|tidak (?:terbaca|terekam)|missing|remaining|the rest|not recorded|(?:wasn|weren)[’']t (?:read|recorded))\b(?:\s\d+\s(?:menit|minutes))?[^.!?\d]*\bzon[ae]\s[1-5]\b/i;
/** "selama 60 menit detakmu di Zona 2" */
const ZONE_SPAN = /\b(?:selama|semua|all)\s(\d+)\s(?:menit|minutes)[^.!?,\d]*\bzon[ae]\s[1-5]\b|\bzon[ae]\s[1-5]\s(?:selama|for)\s(?:all\s)?(\d+)\s(?:menit|minutes)\b/gi;

function findRecountProblems(text: string, facts: InsightFacts): string[] {
  const { recording } = facts.ride;
  if (!recording || !isZoneTold(facts)) return [];
  const sentences = text.split(/[.!?]+(?:\s|$)/).filter((sentence) => HEART_RATE.test(sentence));
  const isJudged = !isZoneJudged(facts) && sentences.some((sentence) => [JUDGED_HEART, ZONE_REACHED, ZONE_REACHED_EN].some((pattern) => pattern.test(sentence)));
  const isWhole = sentences.some((sentence) => WHOLE_RIDE.test(sentence) && !RECORDED.test(sentence)) || [...text.matchAll(ZONE_SPAN)].some(([, before, after]) => Number(before ?? after) > recording.recordedMin);
  const filled = FILLED_GAP.exec(text)?.[0];
  return [
    ...(isJudged ? ["zona tidak dinilai, cukup ceritakan menit yang terekam"] : []),
    ...(isWhole ? ["detaknya hanya terekam di beberapa bagian, jangan menyimpulkan seluruh ride"] : []),
    ...(filled && !/(?<!tidak |not |n[’']t )\b(?:terekam|recorded)\b/i.test(filled) ? ["jangan menebak zona di menit yang tidak terbaca"] : []),
  ];
}

/** Angkanya benar tetapi satuannya tertukar ("25 kilometer" untuk ride 25 menit). */
function findSwappedUnits(all: string, facts: InsightFacts): string[] {
  const { session, ride, day } = facts;
  const minutes = [ride.minutes, ...(ride.zoneMin ?? []), ride.recording?.recordedMin, ride.recording?.missingMin, ...day.flatMap((row) => [row.minutes, row.gapMin, row.gapMin === null ? null : row.gapMin % 60, row.aboveZoneMin]),
    ...(session ? [session.planMin, session.riddenMin, session.planMin - session.riddenMin] : [])];
  const gapHours = day.flatMap(({ gapMin }) => (gapMin === null ? [] : [Math.floor(gapMin / 60)]));
  const units: [RegExp, (number | null | undefined)[]][] = [[/(\d+(?:[.,]\d+)?)\s*(?:km|kilomet(?:er|re)s?)\b/gi, [ride.km]], [/(\d+(?:[.,]\d+)?)\s*(?:%|per ?cent|persen)/gi, [session?.zonePct]], [/(\d+(?:[.,]\d+)?)[\s-]*(?:menit|minutes?|mins?)\b/gi, minutes], [/(\d+(?:[.,]\d+)?)[\s-]*(?:jam|hours?)\b/gi, gapHours]];
  return units.flatMap(([pattern, known]) => [...all.matchAll(pattern)].filter(([, number = ""]) => !known.includes(numbersIn(number)[0])).map(([match]) => match));
}

function findSectionProblems(section: keyof InsightSections, raw: string, facts: InsightFacts): string[] {
  const text = raw.replaceAll(WARM_UP, "").replace(WARM_UP_EN, "");
  const { session } = facts;
  const isTooHard = session?.zoneOk === false && !session.hard;
  const isTold = isZoneTold(facts);
  const heartText = section === "improve" ? text.replace(SENSOR_ADVICE, "") : text;
  // Nama kunci zona_1…5 bukan angka fakta; nomor zona di kalimat selalu boleh.
  const allowed = new Set(numbersIn(buildInsightPrompt(facts).replace(/zona_\d/g, "")));
  const unknown = numbersIn(text.replace(ZONE_NUMBER, "")).filter((number) => !allowed.has(number));
  const swapped = findSwappedUnits(text, facts);
  const checks: [boolean, string][] = [
    [PARTIAL_WORD.test(isTold ? text.replace(PARTLY_RECORDED, "") : text), 'jangan menulis "sebagian" sebagai penilaian'],
    [MATCH_WORD.test(text) && (session?.label !== "sesuai" || NOT_MATCHING.test(text)), 'jangan menulis kata "sesuai"'],
    [session?.durationOk === false && (FULFILLED.test(text) || FULFILLED_EN.test(text)), "waktunya kurang dari rencana, jangan menulis terpenuhi atau tercapai"],
    [session?.durationOk === true && (TOO_SHORT.test(text) || TOO_SHORT_EN.test(text)), "waktunya terpenuhi, jangan menulis kurang"],
    [!isZoneJudged(facts) && !isTold && HEART_RATE.test(heartText), "zona tidak dinilai, jangan menyebut zona atau detak jantung"],
    [isTooHard && (CALM_HEART.test(text) || CALM_HEART_EN.test(text)), "detak jantungnya terlalu lama di atas zona target, jangan menulis terjaga atau santai"],
    [isTooHard && BELOW_ZONE.test(text), "ride-nya di atas zona target, bukan di bawah"],
    [session?.zoneOk === false && (ZONE_REACHED.test(text) || ZONE_REACHED_EN.test(text)), "zona targetnya belum terpenuhi, jangan menulis tercapai"],
    [YESTERDAY.test(text), 'tulis "ride ini" atau "hari itu", bukan "kemarin"'],
    [NUMBER_WORD.test(text), "tulis durasi dan jarak dengan angka dari fakta, jangan dieja"],
    [SCHEDULE_CHANGE.test(text), "jangan menulis perubahan jadwal, sesi, atau program"],
    [unknown.length > 0, `angka ini tidak ada di fakta: ${unknown.join(", ")}`],
    [swapped.length > 0, `angka dan satuannya tidak cocok dengan fakta: ${swapped.join(", ")}`],
    [INVENTED_UNIT.test(text), "jangan menulis kg, bpm, atau watt"],
    [FOOD_OR_MEDICAL.test(text), "jangan membahas makanan, obat, atau penyakit"],
  ];
  return [...checks.flatMap(([isProblem, message]) => (isProblem ? [message] : [])), ...findRecountProblems(heartText, facts)];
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
