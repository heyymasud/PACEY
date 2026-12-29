// Alasan hasil dan isi Detail ulasan ride (brief insight-alasan.md § Urutan di HP, § Keadaan). Fungsi murni; layar hanya menampilkan.
import { currentLocale, t } from "../i18n";
import type { Rpe } from "./compliance";
import { type Advice, clockText, describeSleep, type FollowStatus, followUp, isHilly, isLate, isTolerated, type ReviewFacts } from "./review";

export type Reason = { label: string; value: string; note: string | null; /** kosong = belum bisa dinilai. */ state: "cukup" | "kurang" | "kosong" };
export type DetailRow = { label: string; value: string; note: string | null };
export type DetailSection = { title: string; lead: string | null; rows: DetailRow[]; /** Bagian santai tiap ride, 0–100. */ bars: { label: string; pct: number }[] };

const RPE_TEXT: Record<Rpe, string> = { ringan: "Ringan", pas: "Pas", berat: "Berat", sangat_berat: "Sangat berat" };
const QUARTER_NAMES = ["Awal", "Seperempat kedua", "Seperempat ketiga", "Akhir"];
const MIN_FLOW_MIN = 20;
const MAX_BARS = 4;

const minTime = (planMin: number, ratioPct: number) => Math.ceil((planMin * ratioPct) / 100);

/** Pembulatan tidak boleh tampak sudah mencapai batas, atau sebaliknya. */
function shownMinutes({ durationOk, riddenMin }: { durationOk: boolean; riddenMin: number }, min: number): number {
  return durationOk ? Math.max(riddenMin, min) : Math.min(riddenMin, min - 1);
}

function effortReason(facts: ReviewFacts): Reason {
  const { session, flags, ride: { rpe }, zoneOkPct } = facts;
  if (!session) throw new Error("ride bebas tidak punya alasan");
  if (session.zoneOk === null && flags.includes("mtb_pergelangan")) {
    if (rpe === null) return { label: t("Rasanya"), value: t("Belum diisi"), note: t("Isi rasanya supaya penilaiannya lengkap"), state: "kosong" };
    const isFit = (rpe === "ringan" || rpe === "pas") !== session.hard;
    return { label: t("Rasanya"), value: t(RPE_TEXT[rpe]), note: isFit ? null : session.hard ? t("Sesi berat biasanya terasa berat") : t("Hari santai seharusnya terasa ringan atau pas"), state: isFit ? "cukup" : "kurang" };
  }
  const label = session.hard ? t("Blok berat") : t("Santai");
  if (session.zoneOk === null) return { label, value: t("Belum bisa dinilai"), note: flags.includes("tanpa_zona") ? t("Batas zonamu belum ada") : t("Detak jantungnya tidak terekam dengan baik"), state: "kosong" };
  const state = session.zoneOk ? "cukup" : "kurang";
  if (isTolerated(facts)) return { label, value: t("Cukup santai"), note: flags.includes("panas") ? t("Panasnya diperhitungkan") : t("Lonjakan singkatnya tidak dihitung"), state };
  const note = session.zoneOk ? null : t("Targetnya minimal {pct}%", { pct: zoneOkPct });
  return { label, value: session.hard ? t("{pct}% di Zona {zone} atau lebih", { pct: session.zonePct ?? 0, zone: session.zoneTarget ?? "" }) : t("{pct}% dari waktumu", { pct: session.zonePct ?? 0 }), note, state };
}

/** Satu baris per syarat; batasnya ditulis hanya bila belum tercapai. Kosong untuk ride bebas dan hari yang belum lewat. */
export function listReasons(facts: ReviewFacts, durationOkPct: number): Reason[] {
  const { session, day, soFar } = facts;
  if (!session || soFar) return [];
  const min = minTime(session.planMin, durationOkPct);
  const notes = [day.length > 1 && t("Dari {count} ride hari itu", { count: day.length }), !session.durationOk && t("Targetnya minimal {min} menit", { min })].filter(Boolean);
  return [
    { label: t("Waktu"), value: t("{ridden} dari {plan} menit", { ridden: shownMinutes(session, min), plan: session.planMin }), note: notes.join(". ") || null, state: session.durationOk ? "cukup" : "kurang" },
    effortReason(facts),
  ];
}

const row = (label: string, value: string, note: string | null = null): DetailRow => ({ label, value, note });
const section = (title: string, values: Partial<DetailSection>): DetailSection => ({ title, lead: null, rows: [], bars: [], ...values });

function explainResult(facts: ReviewFacts, durationOkPct: number): DetailSection {
  const { session, soFar, zoneOkPct } = facts;
  if (!session) return section(t("Tentang ride ini"), { lead: t("Ride ini di luar jadwal, jadi tidak dibandingkan dengan target apa pun. Bebannya tetap dihitung.") });
  const min = minTime(session.planMin, durationOkPct);
  const ridden = shownMinutes(session, min);
  const time = row(t("Waktu"), t("{ridden} dari {plan} menit", { ridden, plan: session.planMin }), session.durationOk
    ? t("Dianggap cukup mulai {min} menit. Kamu {diff} menit di atas batas itu.", { min, diff: ridden - min }) : t("Dianggap cukup mulai {min} menit. Masih kurang {diff} menit.", { min, diff: min - ridden }));
  if (soFar) return section(t("Kenapa hasilnya begini"), { lead: t("Harinya belum selesai, jadi hasilnya bisa berubah kalau kamu gowes lagi."), rows: [time] });
  const reason = effortReason(facts);
  const rule = session.zoneOk === null ? reason.note : session.hard
    ? t("Yang dinilai hanya bagian bloknya, bukan pemanasan dan pendinginan. Dianggap kena mulai {pct}%.", { pct: zoneOkPct })
    : t("Yang dihitung santai: detak di Zona {zone} atau di bawahnya. Dianggap cukup mulai {pct}% dari waktumu.", { zone: session.zoneTarget ?? "", pct: zoneOkPct });
  return section(t("Kenapa hasilnya begini"), { rows: [time, row(reason.label, reason.value, [isTolerated(facts) && reason.note, rule].filter(Boolean).join(". ") || null)] });
}

function describeFlow({ pattern }: ReviewFacts): DetailSection | null {
  if (!pattern || pattern.minutes < MIN_FLOW_MIN || pattern.quarters.some(({ bpm }) => bpm === null)) return null;
  const top = pattern.quarters.reduce((best, quarter) => ((quarter.bpm ?? 0) > (best.bpm ?? 0) ? quarter : best));
  return section(t("Jalannya ride-mu"), {
    lead: pattern.aboveMin === 0 ? t("Stabil dari awal sampai selesai. Tidak ada menit yang rata-ratanya lewat zona santai.") : t("Paling tinggi di menit {from} sampai {to}, rata-rata {bpm} bpm.", { from: top.from, to: top.to, bpm: top.bpm ?? 0 }),
    rows: pattern.quarters.map(({ from, to, bpm, aboveMin }, i) => row(t(QUARTER_NAMES[i] ?? ""), t("{bpm} bpm", { bpm: bpm ?? 0 }),
      `${t("Menit {from}–{to}.", { from, to })} ${aboveMin === 0 ? t("Semuanya santai.") : aboveMin === to - from + 1 ? t("Semuanya di atas zona santai.") : t("{minutes} menit di atas zona santai.", { minutes: aboveMin })}`)),
  });
}

const ADVICE_TEXT: Record<Advice, string> = {
  ngobrol: "Jaga tetap bisa ngobrol satu kalimat penuh.", mulai_pelan: "Buat 10 menit pertama pelan.", gigi: "Pindah ke gigi ringan lebih awal.", waktu: "Cari waktu yang lebih longgar.",
  tahan: "Tahan diri di hari santai.", istirahat: "Kasih badanmu waktu istirahat.", jam_sejuk: "Hindari jam yang panas.", tidur: "Mulai lebih awal, supaya ada jeda sebelum tidur.",
  sensor: "Pastikan detak jantungnya terekam.", sabuk: "Pakai sabuk dada di medan kasar.", tahan_blok: "Tahan bloknya sampai habis.", rata_blok: "Jaga semua bloknya sama berat.",
};
const STATUS_TEXT: Record<FollowStatus, string> = { berhasil: "Berhasil", belum: "Belum berhasil", menunggu: "Masih menunggu", tidak_terlihat: "Belum bisa dilihat" };

function followNote(facts: ReviewFacts, advice: Advice, status: FollowStatus): string {
  const { pattern, session } = facts;
  if (status === "menunggu") return t("Baru bisa dilihat di sesi yang cocok.");
  if (status === "tidak_terlihat") return t("Data ride ini tidak cukup untuk menilainya.");
  if (advice === "mulai_pelan" && pattern) return status === "berhasil" ? t("{minutes} menit pertama tetap di zona santai.", { minutes: facts.config.slow_start_min }) : t("Detakmu sudah lewat zona santai di menit {minute}.", { minute: pattern.easyStartMin + 1 });
  if (advice === "waktu" && session) return t("Kali ini {ridden} dari {plan} menit.", { ridden: session.riddenMin, plan: session.planMin });
  if (advice === "sensor") return status === "berhasil" ? t("Detakmu terekam di ride ini.") : t("Detakmu belum terekam dengan baik.");
  if (advice === "tidur") return t("Ride ini selesai jam {time}.", { time: clockText(facts.endMin) });
  return status === "berhasil" ? t("Beratnya sudah sesuai target di ride ini.") : t("Beratnya belum sesuai target di ride ini.");
}

function describeFollowUp(facts: ReviewFacts): DetailSection | null {
  const follow = followUp(facts);
  return follow && section(t("Saran sebelumnya"), { rows: [row(t(ADVICE_TEXT[follow.advice]), t(STATUS_TEXT[follow.status]), followNote(facts, follow.advice, follow.status))] });
}

const average = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

function compareHabit(facts: ReviewFacts): DetailSection | null {
  const { session, past, climbM, config } = facts;
  if (!session || past.length < config.history_min_rides) return null;
  const same = past.filter(({ kind }) => kind === session.kind);
  const climbs = past.flatMap((ride) => (ride.climbM === null ? [] : [ride.climbM]));
  const rows = [
    ...(same.length > 0 ? [row(t("Waktu"), t("{minutes} menit", { minutes: session.riddenMin }), t("Rata-rata {count} sesi sejenis sebelumnya {minutes} menit.", { count: same.length, minutes: average(same.map(({ minutes }) => minutes)) }))] : []),
    ...(climbM !== null && climbs.length > 0 ? [row(t("Menanjak"), t("{climb} m", { climb: climbM }), t("Rata-rata {count} ride terjadwal sebelumnya {climb} m.", { count: climbs.length, climb: average(climbs) }))] : []),
  ];
  const isComparable = !session.hard && session.zonePct !== null && !isTolerated(facts);
  const before = isComparable ? past.flatMap(({ date, easyPct }) => (easyPct === null ? [] : [{ label: shortDate(date), pct: easyPct }])).slice(0, MAX_BARS) : [];
  return rows.length + before.length === 0 ? null : section(t("Dibanding kebiasaanmu"), { rows, bars: before.length > 0 ? [{ label: t("Ride ini"), pct: session.zonePct ?? 0 }, ...before] : [] });
}
const shortDate = (date: string) => new Intl.DateTimeFormat(currentLocale(), { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

function describeConditions(facts: ReviewFacts): DetailSection {
  const { heatC, climbM, sleepMin, startMin, endMin, ride: { rpe }, bikeKg, config } = facts;
  const isShort = sleepMin !== null && sleepMin < config.short_sleep_h * 60 && (rpe === "berat" || rpe === "sangat_berat");
  return section(t("Kondisi saat ride"), {
    rows: [
      ...(heatC === null ? [] : [row(t("Terasa"), t("{temp}°C", { temp: heatC }), heatC >= facts.hotC ? t("Udara panas bisa menaikkan detak walau kayuhanmu sama.") : null)]),
      ...(climbM === null ? [] : [row(t("Menanjak"), t("{climb} m", { climb: climbM }), isHilly(facts) ? t("Rutenya banyak menanjak. Di tanjakan, detak lebih mudah naik.") : null)]),
      row(t("Mulai dan selesai"), `${clockText(startMin)}–${clockText(endMin)}`, isLate(facts) ? t("Selesainya dekat jam tidur. Sisakan waktu untuk tenang dulu.") : null),
      ...(sleepMin === null ? [] : [row(t("Tidur malam sebelumnya"), describeSleep(sleepMin), isShort ? t("Kurang tidur bisa bikin ride terasa lebih berat.") : null)]),
      ...(bikeKg === null ? [] : [row(t("Bobot sepeda"), t("{weight} kg", { weight: bikeKg.toLocaleString(currentLocale()) }), isHilly(facts) ? t("Di tanjakan, bobot sepeda ikut terasa. Di jalan datar pengaruhnya kecil.") : null)]),
    ],
  });
}

function describeWeek({ week }: ReviewFacts): DetailSection {
  return section(t("Minggu ini"), { rows: [
    row(t("Sampai ride ini"), t("{rides} ride", { rides: week.rides }), t("Totalnya {minutes} menit.", { minutes: week.minutes })),
    ...(week.planned > 0 ? [row(t("Sesi terjadwal"), t("{done} dari {planned}", { done: week.done, planned: week.planned }))] : []),
  ] });
}

export function buildDetails(facts: ReviewFacts, durationOkPct: number): DetailSection[] {
  return [explainResult(facts, durationOkPct), describeFlow(facts), describeFollowUp(facts), compareHabit(facts), describeConditions(facts), describeWeek(facts)].filter((item) => item !== null);
}
