// Pesan bahasa Inggris → kata kunci Indonesia yang dikenal chat-wish.ts, jadi satu set aturan membaca kedua bahasa (FR-ONB-02, BR-CHT-06). Fungsi murni.
// ponytail: penggantian kata berurutan, bukan penerjemah. Kalimat dengan susunan lain hanya membuat coach bertanya; kartunya tetap menunggu persetujuan.
const DAYS: Record<string, string> = { mon: "senin", tue: "selasa", wed: "rabu", thu: "kamis", fri: "jumat", sat: "sabtu", sun: "minggu" };
const DAY = "(senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|lusa|hari ini)";
const MONTH = "(jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)";
const SESSION = "(?:sessions?|rides?|workouts?|training|one)";

/** Urutannya penting: frasa dulu, baru kata tunggal. */
const RULES: [RegExp, string | ((...found: string[]) => string)][] = [
  [/[’`]/g, "'"],
  [/\b(?:this|next|last) (?:week|weekend)\b/g, " "],
  [/\b(?:the )?day after tomorrow\b/g, "lusa"], [/\b(?:tomorrow|tmrw|tmr)\b/g, "besok"], [/\b(?:today|tonight)\b/g, "hari ini"],
  [/\b(?:this |next |on )?(mon|tue|wed|thu|fri|sat|sun)(?:day|s|sday|nesday|rs|rsday|urday)?\b/g, (_, day = "") => DAYS[day] ?? day],
  [/\baugust\b|\baug\b/g, "agu"], [/\boctober\b|\boct\b/g, "okt"], [/\bdecember\b|\bdec\b/g, "des"], [/\b(?:january|february|march|april|june|july|september|november)\b/g, (month) => month.slice(0, 3)], [/\bmay (?=\d)|(?<=\d(?:st|nd|rd|th)? )may\b/g, "mei "],
  [/\b(\d{1,2})(?:st|nd|rd|th)\b/g, "tanggal $1"], [new RegExp(`\\b${MONTH} (?:tanggal )?(\\d{1,2})\\b`, "g"), "$2 $1"], [new RegExp(`\\btanggal (\\d{1,2}) (?:of )?${MONTH}\\b`, "g"), "$1 $2"],
  // Asal sesi: "Wednesday's session", "the Wednesday ride", "my session on Wednesday".
  [new RegExp(`\\b${DAY}(?:'s)? (?:long ride)\\b`, "g"), "ride panjang $1"], [new RegExp(`\\b${DAY}(?:'s)? ${SESSION}\\b`, "g"), "sesi $1"], [new RegExp(`\\b${SESSION} (?:on|for|from|planned for) ${DAY}\\b`, "g"), "sesi $1"],
  [/\blong rides?\b/g, "ride panjang"],
  [/\b(?:don't|do not|doesn't|does not|didn't|isn't|is not|aren't|not) (?:have (?:any )?time|make time)\b|\b(?:have |there's |there is |got )?no time\b/g, "tidak ada waktu"],
  [/\b(?:it's |that's |it is )?(?:fine|ok|okay|no problem|no worries)(?= (?:with|by|for) me\b)/g, "oke"],
  [/\b(?:can't|cannot|can not|cant|won't be able to|unable to|not able to)(?: (?:ride|train|make it|do it|do|make))?\b|\b(?:doesn't|does not|won't|don't|do not) (?:work|suit)\b/g, "tidak bisa"],
  [/\b(?:don't|do not|dont|never|no longer)\b/g, "jangan"], [/\b(?:isn't|aren't|wasn't|not|no)\b/g, "tidak"],
  [/\b(?:working late|work late|overtime)\b/g, "lembur"], [/\b(?:busy|travell?ing|away|out of town|booked|a wedding|an appointment|a trip|on call|have work|at work)\b/g, "sibuk"],
  [/\b(?:i mean|i meant|actually|i mean to say)\b/g, "maksudku"], [/\b(?:except|other than|anything but|apart from|instead of)\b/g, "selain"], [/\binstead\b/g, "aja"],
  [/\b(?:move|moved|shift|push|reschedule|bring)\b/g, "geser"], [/\b(?:swap|switch|trade)\b/g, "tukar"], [/\bwith\b/g, "dengan"],
  [/\b(?:change|replace)\b/g, "ganti"], [/\bpostpone\b/g, "tunda"], [/\bpause\b/g, "jeda"], [/\b(?:resume|continue|restart)\b/g, "lanjut"], [/\bcancel\b/g, "batal"],
  [/\b(?:make it |make my \w+ )?(?:lighter|easier)\b/g, "ringanin"], [/\b(?:make it )?shorter\b/g, "pendekin"], [/\bonly (?:have|got)\b|\b(?:have|got) only\b/g, "cuma punya"],
  [/\b(?:tired|exhausted|worn out)\b/g, "capek"], [/\b(?:sick|ill|unwell|a cold|a fever|fever)\b/g, "sakit"],
  [/\b(?:why|how come)\b/g, "kenapa"], [/\bhow (?:hard|long|many|much|far|intense)\b/g, "seberapa"], [/\b(?:what's|what|which)\b/g, "apa"], [/\bwhen(?:'s)?\b/g, "kapan"], [/\bhow(?:'s| about)?\b/g, "gimana"],
  [/\b(?:explain|tell me)\b/g, "tolong jelaskan"], [/\b(?:please|could you|can you|would you|i want|i'd like|i would like|want)\b/g, "tolong"], [/\b(?:can|may|could|works?|free|available|possible)\b/g, "bisa"],
  [/\b(?:sorry|oops)\b/g, "sorry"], [/\bbut\b/g, "tapi"], [/\bbecause\b/g, "karena"], [/\bif\b/g, "kalau"], [/\bor\b/g, "atau"], [/\bthen\b/g, "terus"], [/\bso that\b/g, "supaya"],
  [/\b(?:sessions?|workouts?)\b/g, "sesi"], [/\btraining\b/g, "latihan"], [/\bprogram|plan\b/g, "program"], [/\bminutes?\b/g, "menit"], [/\bhours?\b/g, "jam"],
  [/\b(?:easy|relaxed)\b/g, "santai"], [/\b(?:light)\b/g, "ringan"], [/\bhard\b/g, "berat"], [/\bshort\b/g, "pendek"], [/\blong\b/g, "lama"], [/\brest day\b/g, "istirahat"], [/\brest\b/g, "istirahat"],
  [/\b(?:always|again|still)\b/g, "terus"], [/\bnext\b/g, "berikutnya"], [/\b(?:yes|yeah|yep|sure|agreed)\b/g, "ya"], [/\b(?:okay|fine|great|thanks|thank you)\b/g, "oke"], [/\b(?:to|until)\b/g, "ke"], [/\b(?:that day)\b/g, "hari itu"],
  [/\b(?:the|a|an|my|me|i|i'm|i've|i'll|it|it's|its|is|are|am|was|be|been|do|does|did|should|shall|will|would|for|of|on|at|in|so|this|that|there|s|have|has|got|you|let's|let|just|really|very)\b(?:'s)?/g, " "],
];

export const toIndonesian = (text: string): string => RULES.reduce((result, [pattern, to]) => (typeof to === "string" ? result.replace(pattern, to) : result.replace(pattern, to)), text.toLowerCase()).replace(/ {2,}/g, " ").replace(/ (?=[,.!?])/g, "").trim();
