// Pemeriksa kalimat ulasan AI terhadap fakta mesin aturan (BR-FUE-03, AC-INS-06, NFR-AIS-01).
// ponytail: daftar kata, jadi pernyataan salah dengan kata lain bisa lolos; label besarnya tetap dari mesin aturan. Bila sering terjadi, "assessment" ditulis mesin aturan saja.
import type { Label } from "../rules/compliance";
import type { InsightFacts, InsightText } from "../rules/insight";
import { buildInsightPrompt, isZoneJudged, kmGap } from "./insight-prompt";

export type InsightDraft = InsightText & { label: Label | null };

/** "21,3" dan "21.3" sama. */
const numbersIn = (value: string) => (value.match(/\d+(?:[.,]\d+)?/g) ?? []).map((number) => Number(number.replace(",", ".")));

/** Kata penilaian hanya milik label dari mesin aturan. */
const LABEL_WORD = /\b(?:sesuai|sebagian)\b/i;
/** Tujuan ("supaya waktunya terpenuhi") bukan pernyataan hasil. */
const NOT_GOAL = "(?<!\\b(?:supaya|agar|biar|untuk|kalau|bila|jika)\\b[^.!?,]{0,40})";
const NOT_NEGATED = "(?<!\\b(?:belum|tidak|kurang)\\s(?:\\w+\\s)?)";
const FULFILLED = new RegExp(`${NOT_GOAL}${NOT_NEGATED}\\b(?:terpenuhi|memenuhi|tercapai|tuntas|mencapai target|cocok dengan rencana|menyelesaikan\\s(?:\\w+\\s){0,2}(?:rencana|target)\\w*|(?:waktu|durasi)\\w*\\s(?:\\w+\\s)?penuh)\\b`, "i");
const TOO_SHORT = /\b(?:waktu|durasi)\w*\s(?:(?!terpenuhi|penuh|cukup)\w+\s){0,2}(?:kurang|(?:belum|tidak)\s(?:\w+\s)?(?:terpenuhi|memenuhi|tercapai))\b/i;
const HEART_RATE = /\b(?:zona\w*|detak\w*|denyut\w*|jantung\w*|nadi\w*|hr)\b/i;
const CALM_HEART = new RegExp(`${NOT_GOAL}\\bjantung\\w*\\s(?:(?!belum|tidak|kurang)\\w+\\s){0,2}(?:terjaga|santai|stabil)\\b`, "i");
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
  const { session, ride, day, similar } = facts;
  const minutes = [ride.minutes, ...(ride.zoneMin ?? []), ...day.flatMap((row) => [row.minutes, row.gapMin, row.gapMin === null ? null : row.gapMin % 60, row.aboveZoneMin]),
    ...(session ? [session.planMin, session.riddenMin, session.planMin - session.riddenMin] : []), ...(similar ? [similar.minutes, Math.abs(ride.minutes - similar.minutes)] : [])];
  const gapHours = day.flatMap(({ gapMin }) => (gapMin === null ? [] : [Math.floor(gapMin / 60)]));
  const units: [RegExp, (number | null | undefined)[]][] = [[/(\d+(?:[.,]\d+)?)\s*(?:km|kilometer)\b/gi, [ride.km, similar?.km, kmGap(facts)]], [/(\d+(?:[.,]\d+)?)\s*(?:%|persen)/gi, [session?.zonePct]], [/(\d+(?:[.,]\d+)?)\s*menit\b/gi, minutes], [/(\d+(?:[.,]\d+)?)\s*jam\b/gi, gapHours]];
  return units.flatMap(([pattern, known]) => [...all.matchAll(pattern)].filter(([, number = ""]) => !known.includes(numbersIn(number)[0])).map(([match]) => match));
}

export function findInsightProblems(draft: InsightDraft, facts: InsightFacts): string[] {
  const label = facts.session?.label ?? null;
  const all = [draft.assessment, draft.good, draft.improve, draft.comparison ?? ""].join(" ");
  // Nama kunci zona_1…5 bukan angka fakta; nomor zona di kalimat selalu boleh.
  const allowed = new Set(numbersIn(buildInsightPrompt(facts).replace(/zona_\d/g, "")));
  const unknown = numbersIn(all.replace(ZONE_NUMBER, "")).filter((number) => !allowed.has(number));
  const problems: string[] = [];
  if (draft.label !== label) problems.push(`label harus ${label ?? "null"}`);
  if (LABEL_WORD.test(all)) problems.push('jangan menulis kata "sesuai" atau "sebagian" di kalimat');
  if (facts.session?.durationOk === false && FULFILLED.test(all)) problems.push("waktunya kurang dari rencana, jangan menulis terpenuhi atau tercapai");
  if (facts.session?.durationOk && TOO_SHORT.test(all)) problems.push("waktunya terpenuhi, jangan menulis kurang");
  if (!isZoneJudged(facts) && HEART_RATE.test(all)) problems.push("zona tidak dinilai, jangan menyebut zona atau detak jantung");
  if (facts.session?.zoneOk === false && !facts.session.hard && CALM_HEART.test(all)) problems.push("detak jantungnya terlalu lama di atas zona target, jangan menulis terjaga atau santai");
  if (facts.session?.zoneOk === false && !facts.session.hard && HARDER.test(draft.improve)) problems.push("ride-nya terlalu berat, improve harus menyarankan lebih pelan atau gigi lebih ringan");
  if (NUMBER_WORD.test(all)) problems.push("tulis durasi dan jarak dengan angka dari fakta, jangan dieja");
  if (SCHEDULE_CHANGE.test(all)) problems.push("jangan menulis perubahan jadwal, sesi, atau program");
  if (SECOND_ADVICE.test(draft.improve) || draft.improve.split(/[.!?]+(?:\s|$)/).filter(Boolean).length > MAX_IMPROVE_SENTENCES) problems.push("improve harus tepat satu saran, maksimal 2 kalimat");
  if (unknown.length > 0) problems.push(`angka ini tidak ada di fakta: ${unknown.join(", ")}`);
  const swapped = findSwappedUnits(all, facts);
  if (swapped.length > 0) problems.push(`angka dan satuannya tidak cocok dengan fakta: ${swapped.join(", ")}`);
  if (INVENTED_UNIT.test(all)) problems.push("skor_latihan tidak punya satuan, dan jangan menulis kg, bpm, atau watt");
  if (FOOD_OR_MEDICAL.test(all)) problems.push("jangan membahas makanan, obat, atau penyakit");
  if (draft.comparison && !facts.similar) problems.push("comparison harus null karena tidak ada ride serupa");
  return problems;
}
