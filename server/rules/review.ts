// Ulasan ride: memilih sudut cerita, saran, dan kalimat tulisan tangan dari fakta ride (FR-INS-02, BR-INS-07; brief insight-alasan.md). Fungsi murni.
import { currentLanguage, currentLocale, t } from "../i18n";
import { formatTimeOfDay } from "../time";
import type { HrChart } from "./hr-summary";
import type { InsightFacts } from "./insight";
import type { SessionKind } from "./program";
import { REVIEW_LINES, type ReviewLine } from "./review-lines";
import { nameDay } from "./session-names";

/** "23.42"; bahasa Inggris "23:42". */
export const clockText = (minutes: number) => (currentLanguage() === "id" ? formatTimeOfDay(minutes).replace(":", ".") : formatTimeOfDay(minutes));

export type Angle = "saran" | "kebiasaan" | "bagian" | "rasa" | "rute" | "lanjut" | "rutinitas" | "data";
export type Advice = "ngobrol" | "mulai_pelan" | "gigi" | "waktu" | "tahan" | "istirahat" | "jam_sejuk" | "tidur" | "sensor" | "sabuk" | "tahan_blok" | "rata_blok";
export const HEAVY_CAUSES = ["tanjakan", "teman", "semangat", "capek"] as const;
/** Jawaban "Yang bikin berat apa?" */
export type HeavyCause = (typeof HEAVY_CAUSES)[number];
type Situation = "ok" | "berat" | "pendek" | "blok_ok" | "blok_kurang" | "tanpa_detak" | "tanpa_zona" | "mtb" | "bebas" | "sementara";
export type Tag =
  | Situation | "umum" | "santai" | "enteng" | "aman" | "malam" | "panjang" | "terlama" | "naik_panjang" | "lebih_lama" | "mirip" | "lebih_tenang" | "menanjak" | "panas" | "kurang_tidur"
  | "rata" | "lonjakan" | "santai_awal" | "awal_cepat" | "akhir_santai" | "turun_lagi" | "ada_persen" | "zona_ok" | "zona_lewat"
  | "rasa_ringan" | "rasa_pas" | "rasa_enak" | "rasa_berat" | "rasa_kosong" | "zona_ok_rasa" | "rasa_meleset"
  | "lanjut_santai" | "lanjut_panjang" | "lanjut_berat" | `dulu_${Advice}`
  | `sebab_${HeavyCause}` | `lalu_${HeavyCause}` | "sebab_sama" | "sepeda_berat" | "detak_sejajar";

/** Angka T3 di config_value `ins.review`. */
export type ReviewConfig = {
  /** Bagian di atas zona santai baru disebut bila bertahan selama ini. */
  marker_min: number;
  /** "10 menit pertama". */
  slow_start_min: number;
  hilly_m_per_km: number;
  short_sleep_h: number;
  /** Ride yang selesai mulai jam ini dianggap dekat jam tidur. */
  late_hour: number;
  /** Kalimat yang sama tidak dipakai lagi dalam sekian ulasan. */
  repeat_window: number;
  /** Mulai bobot ini, sepeda disebut di ride menanjak. */
  heavy_bike_kg: number;
  /** Sebab ride berat masih diingat selama ini. */
  cause_max_age_days: number;
  /** Perbandingan dengan kebiasaan muncul setelah ride terjadwal sebanyak ini. */
  history_min_rides: number;
};

export type Pattern = {
  minutes: number; aboveMin: number; /** Menit santai sebelum detaknya pertama kali lewat. */ easyStartMin: number;
  /** Bagian terpanjang di atas zona santai, menit mulai 1. */ longest: { from: number; to: number } | null;
  /** Menit pertama yang lewat dan bertahan. */ firstRise: number | null;
  /** Menit santai tanpa putus di akhir. */ easyEndMin: number;
  quarters: { from: number; to: number; bpm: number | null; aboveMin: number }[];
};
export type PastRide = { date: string; daysAgo: number; kind: SessionKind; minutes: number; climbM: number | null; aboveMin: number | null; easyPct: number | null };
/** Pilihan yang tersimpan; teksnya dirangkai ulang dari fakta terbaru saat dibaca. */
export type ReviewChoice = { angle: Angle; advice: Advice; lines: [string, string, string] };

export type ReviewFacts = InsightFacts & {
  soFar: boolean;
  zoneOkPct: number;
  pattern: Pattern | null;
  climbM: number | null;
  heatC: number | null;
  /** Mulai suhu ini disebut panas. */
  hotC: number;
  sleepMin: number | null;
  startMin: number;
  endMin: number;
  /** Sampai ride ini, minggu Senin–Minggu. */
  week: { rides: number; minutes: number; done: number; planned: number };
  /** Ride terjadwal sebelumnya, terbaru dulu. */
  past: PastRide[];
  /** Lebih lama dari semua ride sebelumnya. */
  isLongest: boolean;
  cause: HeavyCause | null;
  /** Jawaban terakhir di ride sebelumnya. */
  lastCause: { cause: HeavyCause; daysAgo: number } | null;
  bikeKg: number | null;
  next: { date: string; kind: SessionKind; minutes: number } | null;
  /** Ulasan sebelumnya, terbaru dulu. */
  history: ReviewChoice[];
  /** Ulasan hari sebelumnya yang sudah jadi sebelum ride ini mulai: hanya saran ini yang bisa sudah dibaca. */
  heard: ReviewChoice | null;
  config: ReviewConfig;
};
export type ReviewText = { assessment: string; good: string; improve: string };

const HARD_KINDS: SessionKind[] = ["tempo", "interval"];
const EASY_END_MIN = 10;
/** Selisih yang cukup besar untuk diceritakan. */
const LONGER_MIN = 3;
const SIMILAR_MIN = 10;
const CALMER_MIN = 5;
const SAFE_MARGIN_PCT = 15;
const LATE_NIGHT_END = 4 * 60; // lewat tengah malam masih malam yang sama
const QUARTERS = [0, 1, 2, 3];

/** Dari data grafiknya, jadi menit yang disebut sama dengan yang digambar. `limitBpm` = batas atas zona santai. */
export function readPattern(perMinute: HrChart["perMinute"], limitBpm: number, markerMin: number): Pattern {
  const isAbove = perMinute.map((bpm) => bpm !== null && bpm > limitBpm);
  const runs: { from: number; to: number }[] = [];
  isAbove.forEach((above, i) => {
    const last = runs.at(-1);
    if (above && last?.to === i) last.to = i + 1;
    else if (above) runs.push({ from: i + 1, to: i + 1 });
  });
  const held = runs.filter(({ from, to }) => to - from + 1 >= markerMin);
  const total = perMinute.length;
  const count = (from: number, to: number) => isAbove.slice(from, to).filter(Boolean).length;
  return {
    minutes: total, aboveMin: count(0, total), easyStartMin: (runs[0]?.from ?? total + 1) - 1,
    longest: held.reduce<Pattern["longest"]>((best, run) => (best && best.to - best.from >= run.to - run.from ? best : run), null),
    firstRise: held[0]?.from ?? null, easyEndMin: total - (runs.at(-1)?.to ?? 0),
    quarters: QUARTERS.map((k) => {
      const [from, to] = [Math.round((total * k) / 4), Math.round((total * (k + 1)) / 4)];
      const known = perMinute.slice(from, to).filter((bpm) => bpm !== null);
      return { from: from + 1, to, bpm: known.length > 0 ? Math.round(known.reduce((sum, bpm) => sum + bpm, 0) / known.length) : null, aboveMin: count(from, to) };
    }),
  };
}

function findSituation({ session, flags, soFar }: ReviewFacts): Situation {
  if (!session) return "bebas";
  if (soFar) return "sementara";
  if (!session.durationOk) return "pendek";
  if (session.zoneOk === null) return flags.includes("mtb_pergelangan") ? "mtb" : flags.includes("tanpa_zona") ? "tanpa_zona" : "tanpa_detak";
  if (session.hard) return session.zoneOk ? "blok_ok" : "blok_kurang";
  return session.zoneOk ? "ok" : "berat";
}

export type FollowStatus = "berhasil" | "belum" | "menunggu" | "tidak_terlihat";
/** Tanjakan hanya jadi bahan cerita bila posisinya sejajar dengan detaknya (BR-INS-09). */
export const isHilly = ({ climbM, ride: { km }, config, isPauseShifted }: ReviewFacts) => !isPauseShifted && climbM !== null && km !== null && km > 0 && climbM / km >= config.hilly_m_per_km;
export const isLate = ({ endMin, config }: ReviewFacts) => endMin >= config.late_hour * 60 || endMin < LATE_NIGHT_END;

/** Angka milik satu ride tidak dicampur dengan menit gabungan sehari. */
const isOnlyRide = ({ day }: ReviewFacts) => day.length === 1;
const isHot = (facts: ReviewFacts) => isOnlyRide(facts) && facts.flags.includes("panas") && facts.heatC !== null && facts.heatC >= facts.hotC;

const judge = (isDone: boolean | null | undefined): FollowStatus => (isDone == null ? "tidak_terlihat" : isDone ? "berhasil" : "belum");
const FOLLOW: Record<Advice, (facts: ReviewFacts) => FollowStatus> = {
  ngobrol: ({ session }) => (!session || session.hard ? "menunggu" : judge(session.zoneOk)),
  tahan: ({ session }) => (!session || session.hard ? "menunggu" : judge(session.zoneOk)),
  mulai_pelan: ({ pattern, config, session }) => (session?.hard ? "menunggu" : judge(pattern && pattern.easyStartMin >= config.slow_start_min)),
  gigi: (facts) => (isHilly(facts) && facts.session && !facts.session.hard ? judge(facts.session.zoneOk) : "tidak_terlihat"),
  waktu: ({ session, soFar }) => (!session || (soFar && !session.durationOk) ? "menunggu" : judge(session.durationOk)),
  sensor: ({ flags }) => judge(!flags.includes("tanpa_hr") && !flags.includes("hr_rusak")),
  tidur: (facts) => judge(!isLate(facts)),
  tahan_blok: ({ session }) => (session?.hard ? judge(session.zoneOk) : "menunggu"),
  rata_blok: ({ session }) => (session?.hard ? judge(session.zoneOk) : "menunggu"),
  istirahat: () => "tidak_terlihat", jam_sejuk: () => "tidak_terlihat", sabuk: () => "tidak_terlihat",
};
/** Apakah saran ulasan terakhir terlihat dijalankan di ride ini; null = belum ada saran yang bisa sudah dibaca. */
export function followUp(facts: ReviewFacts): { advice: Advice; status: FollowStatus } | null {
  const last = facts.heard;
  return last ? { advice: last.advice, status: FOLLOW[last.advice](facts) } : null;
}

const findSimilar = ({ past, session }: ReviewFacts) => past.find(({ kind }) => kind === session?.kind) ?? null;
const sumAbove = ({ pattern, day, session }: ReviewFacts) => {
  if (pattern) return pattern.aboveMin;
  if (session?.hard || day.some(({ aboveZoneMin }) => aboveZoneMin === null)) return null;
  return day.reduce((sum, ride) => sum + (ride.aboveZoneMin ?? 0), 0);
};
const growingLongRides = ({ past, session, day }: ReviewFacts): [number, number] | null => {
  const [last, before] = past.filter(({ kind }) => kind === "ride_panjang");
  const minutes = session?.riddenMin ?? 0;
  return session?.kind === "ride_panjang" && day.length === 1 && last && before && before.minutes < last.minutes && last.minutes < minutes ? [before.minutes, last.minutes] : null;
};
/** Detaknya lewat, tetapi dimaafkan: persennya tidak sama dengan yang terlihat di grafik (BR-INS-03/04). */
export const isTolerated = ({ flags, session, ride: { rpe } }: InsightFacts) => session?.zoneOk === true && (flags.includes("lonjakan_ditoleransi") || (flags.includes("panas") && (rpe === "ringan" || rpe === "pas")));

/** "5 jam 20 menit", atau "5 jam" bila pas. */
export function describeSleep(minutes: number): string {
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return m > 0 ? t("{h} jam {m} menit", { h, m }) : t("{h} jam", { h });
}

type Slots = Record<string, string | number | null>;

function readSlots(facts: ReviewFacts): Slots {
  const { session, ride, pattern, next, week } = facts;
  const similar = findSimilar(facts);
  const minutes = session?.riddenMin ?? ride.minutes;
  const long = growingLongRides(facts);
  const isBackToEasy = pattern?.longest && pattern.easyEndMin === pattern.minutes - pattern.longest.to && pattern.easyEndMin > 0;
  return {
    menit: minutes, rencana: session?.planMin ?? null, kurang: session && !session.durationOk ? Math.max(1, session.planMin - session.riddenMin) : null,
    persen: session?.zonePct == null || isTolerated(facts) ? null : session.zonePct, batas: facts.zoneOkPct, zona: session?.zoneTarget ?? null, lewat: sumAbove(facts),
    dari: pattern?.longest?.from ?? null, sampai: pattern?.longest?.to ?? null, sisa: isBackToEasy ? pattern.easyEndMin : null, naik: pattern?.firstRise ?? null,
    awal: pattern && (pattern.aboveMin === 0 ? facts.config.slow_start_min : pattern.easyStartMin),
    tanjak: isOnlyRide(facts) ? facts.climbM : null, panas: isHot(facts) ? facts.heatC : null, tidur: facts.sleepMin === null ? null : describeSleep(facts.sleepMin), selesai: clockText(facts.endMin),
    hari: next && nameDay(next.date), menit_lanjut: next?.minutes ?? null, ke_minggu: week.rides, total_minggu: week.rides > 1 ? week.minutes : null, selesai_minggu: week.planned > 0 && week.done <= week.planned ? week.done : null, jadwal_minggu: week.planned || null,
    dulu: similar?.daysAgo ?? null, menit_lalu: similar?.minutes ?? null, lewat_lalu: similar?.aboveMin ?? null, selisih: similar && minutes - similar.minutes,
    sebab_hari: facts.lastCause?.daysAgo ?? null, bobot: facts.bikeKg === null ? null : facts.bikeKg.toLocaleString(currentLocale()),
    panjang_a: long?.[0] ?? null, panjang_b: long?.[1] ?? null,
  };
}

function listRideTags(facts: ReviewFacts, slots: Slots): (Tag | false | null | undefined)[] {
  const { session, pattern, ride: { rpe, minutes }, config, flags } = facts;
  const isHeavy = rpe === "berat" || rpe === "sangat_berat";
  const above = Number(slots.lewat ?? 0);
  return [
    session && !session.hard && "santai", !isHeavy && !flags.includes("beban_lebih") && !facts.overrodeAlert && "enteng",
    slots.persen !== null && Number(slots.persen) >= facts.zoneOkPct + SAFE_MARGIN_PCT && "aman",
    isLate(facts) && "malam", session?.kind === "ride_panjang" && "panjang", facts.isLongest && "terlama", slots.panjang_a !== null && "naik_panjang",
    Number(slots.selisih) >= LONGER_MIN && "lebih_lama", slots.selisih !== null && Math.abs(Number(slots.selisih)) <= SIMILAR_MIN && "mirip", slots.lewat !== null && slots.lewat_lalu !== null && Number(slots.lewat_lalu) - above >= CALMER_MIN && "lebih_tenang",
    isOnlyRide(facts) && isHilly(facts) && "menanjak", isHot(facts) && "panas", isHeavy && facts.sleepMin !== null && facts.sleepMin < config.short_sleep_h * 60 && "kurang_tidur",
    pattern && above === 0 && !flags.includes("lonjakan_ditoleransi") && facts.day.every(({ aboveZoneMin }) => !aboveZoneMin) && "rata", pattern?.longest && "lonjakan", pattern?.longest && pattern.longest.to < pattern.minutes && "turun_lagi", Number(slots.persen) > 0 && "ada_persen",
    pattern && above > 0 && pattern.easyStartMin >= config.slow_start_min && "santai_awal", pattern?.firstRise != null && pattern.firstRise <= config.slow_start_min && "awal_cepat",
    pattern && minutes > EASY_END_MIN * 2 && pattern.easyEndMin >= EASY_END_MIN && "akhir_santai",
    session?.zoneOk === true && !session.hard && "zona_ok", session?.zoneOk === false && !session.hard && "zona_lewat",
    rpe === null ? "rasa_kosong" : isHeavy ? "rasa_berat" : "rasa_enak", rpe === "ringan" && "rasa_ringan", rpe === "pas" && "rasa_pas",
    facts.cause && (`sebab_${facts.cause}` as const), facts.lastCause && (`lalu_${facts.lastCause.cause}` as const), facts.cause !== null && facts.cause === facts.lastCause?.cause && "sebab_sama",
    facts.bikeKg !== null && facts.bikeKg >= config.heavy_bike_kg && "sepeda_berat", !facts.isPauseShifted && "detak_sejajar",
    session?.label === "sesuai" && "zona_ok_rasa", rpe !== null && session?.label !== "sesuai" && "rasa_meleset",
  ];
}

/** Masalahnya harus disebut, jadi kalimat umum hanya untuk ride tanpa masalah. */
const ALLOWS_GENERAL: Situation[] = ["ok", "bebas", "blok_ok", "tanpa_detak", "tanpa_zona", "mtb"];

function readTags(facts: ReviewFacts, slots: Slots): Set<Tag> {
  const situation = findSituation(facts);
  const { next } = facts;
  const follow = followUp(facts);
  const tags = [
    situation, ALLOWS_GENERAL.includes(situation) && "umum", ...listRideTags(facts, slots),
    next && (HARD_KINDS.includes(next.kind) ? "lanjut_berat" : next.kind === "ride_panjang" ? "lanjut_panjang" : "lanjut_santai"),
    follow && (situation !== "ok" || follow.status === "berhasil") && (`dulu_${follow.advice}` as const),
  ];
  return new Set(tags.filter((tag): tag is Tag => typeof tag === "string"));
}

const slotsIn = (text: string) => [...text.matchAll(/\{(\w+)/g)].map(([, name]) => name ?? "");

/** Hal yang jarang terjadi atau paling terasa bagi pengguna: didahulukan. */
const NOTABLE: Tag[] = ["malam", "panas", "menanjak", "kurang_tidur", "terlama", "naik_panjang"];
/** Pagar kalimat, bukan tanda kecocokan. */
const GUARDS: Tag[] = ["umum", "santai", "enteng", "detak_sejajar"];
const scoreLine = ({ when }: ReviewLine) => when.reduce((sum, tag) => sum + (GUARDS.includes(tag) ? 0 : NOTABLE.includes(tag) || /^(?:dulu|sebab|lalu)_/.test(tag) ? 2 : 1), 0);

/** Paling cocok dulu; yang seri digilir menurut ride-nya. */
function rank(lines: ReviewLine[], seed: number): ReviewLine[] {
  return lines.map((line, i) => ({ line, order: (i + seed) % lines.length })).sort((a, b) => scoreLine(b.line) - scoreLine(a.line) || a.order - b.order).map(({ line }) => line);
}

/** Kalimat yang paling lama tidak dipakai; yang belum pernah dipakai menang. */
function pickFresh(lines: ReviewLine[], facts: ReviewFacts): ReviewLine | undefined {
  const age = (id: string) => { const at = facts.history.findIndex((choice) => choice.lines.includes(id)); return at === -1 ? Infinity : at; };
  const fresh = lines.find(({ id }) => age(id) >= facts.config.repeat_window);
  return fresh ?? [...lines].sort((a, b) => age(b.id) - age(a.id))[0];
}

/** `prefer` disaring berurutan; saringan yang menyisakan nol kalimat segar dilewati. */
function choose(lines: ReviewLine[], facts: ReviewFacts, prefer: ((line: ReviewLine) => boolean)[]): ReviewLine {
  const recent = new Set(facts.history.slice(0, facts.config.repeat_window).flatMap((choice) => choice.lines));
  const kept = prefer.reduce((rest, isGood) => {
    const good = rest.filter(isGood);
    return good.some(({ id }) => !recent.has(id)) || (good.length > 0 && rest.every(({ id }) => recent.has(id))) ? good : rest;
  }, lines);
  const found = pickFresh(kept, facts);
  if (!found) throw new Error("tidak ada kalimat ulasan yang cocok");
  return found;
}

/** `seed` menggilir kalimat yang sama cocoknya, misalnya jumlah ulasan sebelumnya. */
export function chooseReview(facts: ReviewFacts, seed: number): ReviewChoice {
  const slots = readSlots(facts);
  const tags = readTags(facts, slots);
  const fits = rank(REVIEW_LINES.filter(({ when, text }) => when.every((tag) => tags.has(tag)) && slotsIn(text).every((name) => slots[name] != null)), seed);
  const last = facts.history[0];
  const follow = followUp(facts);
  const of = (part: ReviewLine["part"]) => fits.filter((line) => line.part === part);
  /** Jawaban "Yang bikin berat apa?" selalu ditanggapi lebih dulu. */
  const isAnswer = ({ when }: ReviewLine) => when.some((tag) => tag.startsWith("sebab_"));
  const opening = choose(of("nilai"), facts, [isAnswer, (line) => line.about !== last?.angle]);
  const praise = choose(of("bagus"), facts, [(line) => line.about !== opening.about]);
  const isAdviceDone = (line: ReviewLine) => follow?.status === "berhasil" && line.about === follow.advice;
  const advices = of("saran");
  const open = advices.filter((line) => !isAdviceDone(line));
  const advice = choose(open.length > 0 ? open : advices, facts, [isAnswer, (line) => line.about !== last?.advice]);
  return { angle: opening.about as Angle, advice: advice.about as Advice, lines: [opening.id, praise.id, advice.id] };
}

/** null = ada kalimat yang tidak cocok lagi dengan faktanya, jadi harus dipilih ulang. */
export function renderReview(choice: ReviewChoice, facts: ReviewFacts): ReviewText | null {
  const slots = readSlots(facts);
  const tags = readTags(facts, slots);
  const texts = choice.lines.map((id) => {
    const line = REVIEW_LINES.find((item) => item.id === id);
    if (!line || !line.when.every((tag) => tags.has(tag)) || slotsIn(line.text).some((name) => slots[name] == null)) return null;
    return capitalize(t(line.text, slots as Record<string, string | number>));
  });
  const [assessment, good, improve] = texts;
  return assessment && good && improve ? { assessment, good, improve } : null;
}

const capitalize = (text: string) => (currentLanguage() === "en" ? text.charAt(0).toUpperCase() + text.slice(1) : text);
