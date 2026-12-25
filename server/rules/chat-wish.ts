// Maksud pesan yang tidak boleh bergantung pada model gratis: bertanya, hari tujuan, dan hari yang tidak bisa (BR-CHT-02, FR-CHT-03). Fungsi murni.
// ponytail: daftar kata per anak kalimat, bukan pemahaman bahasa. Kalimat tanpa tanda baca bisa salah baca, dan "besok" di pesan lama dihitung dari hari ini;
// salah baca biasanya hanya membuat coach bertanya, tetapi susunan baru masih bisa lolos ("Jumat bisa hujan"). Kartunya selalu menampilkan harinya dan menunggu persetujuan pengguna.
import { currentLanguage } from "../i18n";
import { addDays } from "../time";
import { toIndonesian } from "./english-wish";
import { indonesianDay } from "./session-names";

const NOT = "(?:nggak|ngga|enggak|gak|ga|gk|tdk|tak|tidak|bukan)";
/** "Nggak bisa tidur" atau "nggak bisa ditukar" bukan halangan gowes. */
const OTHER_VERB = "(?! (?:di\\w{3,}|tidur|ngebut|cepat|kuat|nanjak|makan|geser|pindah|tuk[ae]r))";
const BUSY = new RegExp(`\\b(?:(?<!${NOT} (?:ada |jadi )?)(?:sibuk|lembur|dinas|rapat|meeting|acara|ke ?luar kota|halangan|berhalangan|kerjaan|urusan|kondangan|shift|ngantor|mudik)|(?:gabisa|gabs|${NOT} (?:bisa|bs))${OTHER_VERB}|${NOT} (?:sempat|sempet|ada waktu))\\b`, "i");
const MOVE = /\b(?:geser\w*|pindah\w*|tuk[ae]r\w*|majukan|majuin|mundurkan|mundurin)\b/i;
const WHY = /\b(?:kenapa|mengapa|knp|napa)\b/;
const INFO = /\b(?:latihan|sesinya|jadwalnya) apa (?:aja|saja)\b|\b(?:apa(?:kah)?|(?:se)?berapa|kapan)\b(?! (?:aja|saja|pun)\b)/;
const EXPLAIN = /\b(?:tolong|minta|mau|pengen|pengin|coba)\s+(?:di)?(?:jelas\w*|tahu|tau|tanya|nanya)(?: dong)?\b/gi;
/** Kata yang meminta. "Digeser", "ringan", atau "istirahat" hanya menggambarkan sesinya. */
const REQUEST = /\b(?:ganti(?:in|kan)?|ubah|jeda|lanjut(?:in|kan)?|batal(?:in|kan)|skip|tunda|ringanin|pendekin|kurangin|singkatin|bikin|tolong|minta|mau|pengen|pengin|dong|capek|lelah|sakit|demam|flu|enak badan|bisa|boleh|cuma (?:punya|ada)|(?:kenapa|knp|napa) (?:nggak|ngga|enggak|gak|ga|gk|tidak))\b/i;

const DAY_WORDS: Record<string, string> = { Senin: "senin|snn", Selasa: "selasa|sls", Rabu: "rabu|rbu", Kamis: "kamis|kms", Jumat: "jumat|jmt", Sabtu: "sabtu|sbt|weekend|akhir pekan", Minggu: "minggu|mggu|mgg|weekend|akhir pekan" };
const MONTHS = "(?:jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)\\w*";
/** "Besoknya" = hari sesudahnya, bukan besok. */
const ANY_DAY = `(?:(?:${Object.values(DAY_WORDS).join("|")})(?:nya)?\\b|(?:besok|bsk|lusa|hari ini)\\b|(?:tanggal|tgl) \\d{1,2}|\\d{1,2} ${MONTHS})`;

/** "Minggu ini" = pekan ini, kecuali "hari minggu ini"; "Jumat besok" = Jumat. */
const tidy = (message: string) => (currentLanguage() === "en" ? toIndonesian(message) : message.toLowerCase()).replace(new RegExp(`\\b(?:${NOT} (?:apa[- ]?apa|apa2|papa)|gapapa|gpp)\\b`, "g"), "boleh").replace(/jum['’]at/g, "jumat").replace(/(?<!hari )\bminggu (?:ini|depan|lalu)\b/g, "").replace(new RegExp(`\\b(${Object.values(DAY_WORDS).join("|")}) besok\\b`, "g"), "$1");

export function mentions(text: string, date: string, today: string): boolean {
  const day = Number(date.slice(8));
  const relative = [...(date === today ? ["hari ini"] : []), ...(date === addDays(today, 1) ? ["besok", "bsk"] : []), ...(date === addDays(today, 2) ? ["lusa"] : [])];
  const words = [`(?:${DAY_WORDS[indonesianDay(date)]})(?:nya)?`, ...relative].join("|");
  return new RegExp(`\\b(?:${words})\\b|\\b(?:tanggal|tgl|ke) ${day}\\b(?! menit)|\\b${day} ${MONTHS}`).test(tidy(text));
}

/**
 * Semua kata ada di daftar. Katanya dihapus lalu sisanya diperiksa: `^(?:a|b)+$` berwaktu eksponensial bila satu kata cocok dengan dua cara
 * ("hari ini" = "hari" + "ini"), dan satu pesan saja bisa membekukan server.
 */
const hasOnly = (text: string, words: RegExp): boolean => /\p{L}|\d/u.test(text) && !/[^\s,.!?]/.test(text.replace(words, " "));

const CLAUSE_END = new RegExp(`[,.;!?\\n]+|(?<!\\b${NOT})\\s(?=(?:geser|pindah|tuk[ae]r|ganti|jadi|tapi|terus|trus|kalau|selain|kecuali|jangan)\\b)`, "i");
const REFUSAL = `\\b(?:jangan|jgn|selain|kecuali|gabisa|gamau|ogah|hindari|belum|susah|males|malas|batal|kurang|${NOT})\\b`;
/** Penolakan di mana pun dalam potongan kalimat yang sama, sebelum atau sesudah harinya. Salah tangkapnya hanya membuat coach bertanya. */
const SAME_PART = "(?:(?!\\b(?:tapi|karena|krn|soalnya|gara|biar|supaya|agar)\\b)[^,.;!?\\n])*";
const UNLESS_REFUSED = `(?<!${REFUSAL}${SAME_PART})`;
const NOT_REFUSED_AFTER = `(?!${SAME_PART}(?:${REFUSAL}|${BUSY.source}|\\b(?:capek|lelah|penuh)\\b))`;
const DAY = `(?:${ANY_DAY}|\\d{1,2}\\b(?! menit))`;
const TO_DAY = new RegExp(`${UNLESS_REFUSED}\\b(?:ke|jadi|maunya|boleh|bisa(?:nya)?) (?:hari )?${DAY}${NOT_REFUSED_AFTER}`, "g");
/** "Eh maksudku Sabtu" di akhir pesan; "eh Jumat aku ada nikahan" bukan tujuan. */
const CORRECTED = new RegExp(`${UNLESS_REFUSED}\\b(?:eh|maksudku|maksudnya|sori|sorry|salah),? (?:hari )?${DAY}(?:,? (?:aja|deh|ya|dong|maksudku|maksudnya|coach|kak|makasih|pagi|siang|sore|malam))*[\\s.!?]*$`, "g");
/** "Sama" juga berarti "dan", jadi hanya tujuan bila pengguna minta tukar. */
const SWAP_WITH = new RegExp(`${UNLESS_REFUSED}\\b(?:sama|dengan|dgn) (?:sesi )?(?:hari )?${DAY}${NOT_REFUSED_AFTER}`, "g");
const MOVE_DAY = new RegExp(`${UNLESS_REFUSED}\\b(?:geser|pindah|tuk[ae]r)\\w* (?:hari )?${DAY}${NOT_REFUSED_AFTER}`, "g");
const CHOSEN = new RegExp(`${UNLESS_REFUSED}\\b${ANY_DAY} (?:aja|saja|deh|bisa|boleh|kosong|maksudku|maksudnya)\\b${NOT_REFUSED_AFTER}`, "g");
/** Tujuan yang diminta sebelumnya hanya bertahan bila pesan berikutnya menyetujui atau menunjuk sesinya. */
const AGREES = /\b(?:iya|ya|yes|oke|ok|setuju|betul|yup|tolong|makasih|boleh|jadi|lanjut(?:in|kan)?|geser\w*|pindah\w*|tuk[ae]r\w*|gas|sip|itu|aja|deh|dong|kak|coach)\b/g;
const NAMED_SESSION = new RegExp(`\\b(?:(?:tempo|endurance|interval|pemulihan|recovery|panjang|jauh|long ?ride)\\w*|lr|ride|paling|menit|berikutnya|hari ini)\\b|\\b(?:sesi|latihan|yang|yg) (?!(?:ke|aja|saja|itu|ini|dong|ya|deh|dulu|tadi|lain\\w*|beda|bisa|kosong|di\\w+|geser\\w*|pindah\\w*|tuk[ae]r\\w*|hari)\\b|${DAY})\\w+`);
/** Pesan menunjuk sesinya selain lewat harinya ("ride panjangnya", "sesi terberat"), jadi pilihan AI tidak perlu dikoreksi. */
export const describesSession = (message: string): boolean => NAMED_SESSION.test(tidy(message));

const THE_SESSION = "(?:sesi|latihan|jadwal|yang|yg) (?:hari )?";
const TO_NAMED_DAY = `ke (?:hari )?${ANY_DAY}`;
/**
 * "Geser sesi Minggu", "geser Minggu ke Sabtu", "sesi Minggu mau digeser ke Sabtu". Sengaja sempit, karena salah baca menimpa pilihan AI yang benar:
 * "geser sesinya Sabtu aja" menyebut tujuan, "dinas dari Jumat ke Minggu" bukan sesi, dan hari yang ditolak atau dikoreksi sesudahnya tidak dipakai.
 */
const ORIGIN = new RegExp(`${UNLESS_REFUSED}(?:${[
  `${MOVE.source} ${THE_SESSION}${ANY_DAY}(?! (?:aja|saja|deh)\\b)`,
  `${MOVE.source} (?:dari )?(?:hari )?${ANY_DAY}(?= ${TO_NAMED_DAY})`,
  `\\b${THE_SESSION}${ANY_DAY}(?= (?:(?:tolong|minta|mau|bisa|dong) )?(?:(?:di)?(?:geser|pindah|tuk[ae]r)\\w* )?${TO_NAMED_DAY})`,
].join("|")})${NOT_REFUSED_AFTER}(?!.*\\b(?:eh|maksud\\w*|sori|sorry|salah)\\b)`, "g");
/** Hari sesi yang diminta digeser; kosong bila tidak disebut. */
export function readOrigins(message: string, week: string[], today: string): string[] {
  const named = find(tidy(message), ORIGIN);
  return week.filter((date) => mentions(named, date, today));
}

/** Jawaban atas "mau ke hari apa?": praktis hanya nama hari. */
const ONLY_DAYS = new RegExp(`${DAY}|\\b(?:hari|yang|yg|ya|iya|oke|ok|aja|deh|dong|kalau|mungkin|atau|itu|maksudku|di|bisa|gimana|pagi|siang|sore|malam|kak|coach)\\b`, "g");
/** "Bisa Jumat nggak?" bertanya, bukan menolak; "Kamis bisa Jumat nggak" menolak Jumat. */
const ASKS_IF_POSSIBLE = new RegExp(`\\b((?:bisa|boleh)|(?<!${ANY_DAY} )(?:bisa|boleh) (?:ke )?(?:hari )?${DAY}) ${NOT}(?= *(?:ya|sih|kak|coach)? *(?:[,.!?\\n]|$))`, "g");
const find = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).join(" , ");

function findTargets(text: string): string {
  const targets = [find(text, TO_DAY), /\b(?:di)?tuk[ae]r/.test(text) ? find(text, SWAP_WITH) : "", find(text, CORRECTED)].filter(Boolean).join(" , ");
  return `${targets || find(text, MOVE_DAY)} , ${find(text, CHOSEN)}`;
}

const CLOSES_WITH_NO = new RegExp(`\\b(?:jangan|jgn|batal|gajadi|gabisa|${NOT}(?: (?:deh|jadi|usah|bisa|bs|mau))?)(?: (?:deh|ya|aja|sih|dong|kayaknya|ternyata|ah|ding|aku|hari itu))* *(?:[,.!?\\n]|$)`);
/** "Geser ke Jumat. Eh jangan": ditarik lagi sesudah tujuannya. "Jangan lupa ya" atau halangan di hari lain tidak menariknya. */
function isTakenBack(text: string): boolean {
  const target = findTargets(text).split(" , ").filter(Boolean).at(-1);
  const tail = target ? text.slice(text.lastIndexOf(target) + target.length) : "";
  return !new RegExp(`\\b${ANY_DAY}`).test(tail.replaceAll("hari itu", "")) && (CLOSES_WITH_NO.test(tail) || (tail.includes("hari itu") && BUSY.test(tail)));
}

export type Question = "murni" | "campur";
/** Kosakata bertanya soal jadwal. Kata lain apa pun ("cedera", "hujan", "30") berarti ada yang diceritakan atau diminta. */
const SCHEDULE_WORDS = new RegExp(`${ANY_DAY}|\\b(?:kenapa|mengapa|knp|napa|apa(?:kah|nya)?|(?:se)?berapa|kapan|sih|ya|yah|dong|nih|tuh|aja|saja|coach|kak|halo|hai|selamat|ngapain|gimana|pagi|siang|sore|malam|eh|aku|saya|gue|kita|(?:sesi|latihan|jadwal|program|ride|gowes|rencana|target|jenis|zona|isi|lama|panjang)(?:ku|nya)?|hari|ini|itu|pekan|nanti|yang|di|buat|untuk|ada|harus|perlu|bisa|se(?:kuat|berat|lama|jauh)|santai|ringan|pendek|berat|jauh|paling|banget|terus|menit|jam|hr|berikutnya|selanjutnya|endurance|tempo|interval|long)\\b`, "g");

/** "Ringan aja dong", "apa besok santai aja": minta diringankan, walau semua katanya kosakata jadwal. */
const EASIER = /\b(?:santai|ringan|pendek) (?:aja|saja) dong\b|\b(?:apa|berat|lama|panjang|jauh)\b.*\b(?:santai|ringan|pendek) (?:aja|saja)\b|\b(?:aja|saja) gimana\b/;

/**
 * Pesan yang minta penjelasan, bukan perubahan. Model gratis mengusulkan perubahan dari pertanyaan biasa selama tool-nya ada, jadi:
 * "murni" ("Kenapa sesiku santai terus?", "Sabtu latihan apa?") = tanpa usulan; "campur" ("tinggal 30 menit, enaknya apa?") = hanya geser yang ditahan.
 */
export function readQuestion(message: string): Question | null {
  const text = tidy(message).replace(EXPLAIN, "");
  const isPlain = hasOnly(text, SCHEDULE_WORDS) && !EASIER.test(text);
  const asksInfo = INFO.test(text) && (/\b(?:latihan|sesi) apa\b/.test(text) || find(findTargets(text), new RegExp(ANY_DAY, "g")) === "");
  if (isPlain && (asksInfo || WHY.test(text) || /\bngapain\b|\b(?:sesi|latihan)\w* .*\bgimana\b/.test(text))) return "murni";
  if ([MOVE, REQUEST, BUSY].some((pattern) => pattern.test(text))) return null;
  if (WHY.test(text)) return /\b(?:waktu\w*|kasih)\b/.test(text) || EASIER.test(text) ? "campur" : "murni";
  return asksInfo ? "campur" : null;
}

/** Pertanyaan jadwal tidak memuat hal untuk diingat; model pernah mengarang "Suka latihan berat" dari "Sesi hari ini harus sekuat apa?". */
export const canRemember = (message: string): boolean => readQuestion(message) !== "murni" || !hasOnly(tidy(message), SCHEDULE_WORDS);

type Wishes = {
  /** Hari yang menurut pengguna tidak bisa; tidak boleh menerima sesi lain, juga lewat tukar hari. */
  busy: string[];
  /** Semua hari yang disebut tetapi tidak jelas diminta sebagai tujuan: tidak pernah dipilih sistem, apa pun alasannya. */
  avoided: string[];
  /** Hari tujuan yang diminta di pesan ini. */
  asked: string[];
  /** Hari tujuan di pesan sebelumnya; berlaku hanya bila AI memilihnya juga. */
  askedBefore: string[];
};

/** `said` = beberapa pesan pengguna, yang terakhir pesan ini. Halangan tanpa nama hari berarti hari sesinya; tujuan yang diminta sesudahnya mencabutnya. */
export function readDayWishes(said: string[], week: string[], sessionDate: string, today: string): Wishes {
  const named = (text: string) => week.filter((date) => mentions(text, date, today));
  return said.reduce<Wishes>((before, message) => {
    const text = tidy(message).replace(ASKS_IF_POSSIBLE, "$1");
    const busy = text.split(CLAUSE_END).filter((clause) => BUSY.test(clause)).flatMap((clause) => {
      const targets = findTargets(clause);
      const left = targets.split(" , ").reduce((rest, target) => rest.replace(target, ""), clause);
      return new RegExp(`\\b${ANY_DAY}`).test(left) ? named(left) : [sessionDate];
    });
    const asked = named(hasOnly(text, ONLY_DAYS) ? text : isTakenBack(text) ? "" : findTargets(text)).filter((date) => date !== sessionDate && !busy.includes(date));
    const isKept = hasOnly(text, AGREES) || (![new RegExp(REFUSAL), /\b(?:ganti|cari|lain\w*|beda|hari itu)\b/].some((pattern) => pattern.test(text)) && (NAMED_SESSION.test(text) || mentions(text, sessionDate, today)));
    const dropped = asked.length === 0 && !isKept ? [...before.asked, ...before.askedBefore] : [];
    const keep = (dates: string[]) => dates.filter((date) => !asked.includes(date));
    return { busy: [...keep(before.busy), ...busy], avoided: keep([...before.avoided, ...busy, ...dropped, ...named(text)]), asked, askedBefore: [...before.askedBefore, ...before.asked] };
  }, { busy: [], avoided: [], asked: [], askedBefore: [] });
}
