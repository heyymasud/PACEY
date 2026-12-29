// Kalimat insight dari mesin aturan (PRD § 8.4, FR-INS-07, NFR-REL-02): keterbatasan data, catatan, dan cadangan bila AI gagal. Fungsi murni.
import { t } from "../i18n";
import type { Flag, Label, Rpe } from "./compliance";
import type { Recording } from "./hr-summary";
import type { SessionKind } from "./program";

export type DayPart = "pagi" | "siang" | "sore" | "malam";
export type DayRide = {
  isThis: boolean;
  part: DayPart;
  minutes: number;
  /** Sejak ride sebelumnya di hari itu selesai; null untuk ride pertama. */
  gapMin: number | null;
  /** null = zona tidak dapat dinilai. */
  aboveZoneMin: number | null;
};
export type SimilarRide = { daysAgo: number; minutes: number; km: number | null; load: number | null };
export type InsightFacts = {
  /** null = ride bebas (BR-INS-08). */
  session: { label: Label; kind: SessionKind; hard: boolean; planMin: number; riddenMin: number; durationOk: boolean; zonePct: number | null; zoneOk: boolean | null; zoneTarget: number | null } | null;
  flags: Flag[];
  ride: { minutes: number; km: number | null; load: number | null; /** Hanya dari detak yang terekam. */ zoneMin: number[] | null; /** Terisi = rekamannya rusak: zonanya diceritakan, tidak dinilai (BR-INS-06). */ recording: Recording | null; rpe: Rpe | null };
  /** Semua ride sepeda di hari itu, urut waktu. */
  day: DayRide[];
  similar: SimilarRide | null;
  /** Hari itu pengguna memilih "tetap jalankan sesi asli" (EC-SAF-01). Hanya untuk catatan mesin aturan, tidak dikirim ke AI. */
  overrodeAlert?: boolean;
};
export type InsightText = { assessment: string; good: string; improve: string; comparison: string | null };

/** Jeda sependek ini masih terasa sebagai satu gowes yang sempat berhenti. */
const SHORT_BREAK_MIN = 60;

/** Angka saran, bukan angka ride: pemeriksa kalimat AI mengizinkannya. */
export const WARM_UP = "10 menit pertama";

const LIMITATIONS: Partial<Record<Flag, string>> = {
  tanpa_hr: "Tidak ada rekaman detak jantung, jadi zona tidak dapat dinilai. Penilaian memakai durasi saja.",
  tanpa_zona: "Batas zona detak jantungmu belum diketahui, jadi penilaian memakai durasi saja.",
  mtb_pergelangan: "Sensor di pergelangan sering meleset di MTB atau gravel, jadi zona tidak dinilai. Chest strap (sabuk dada) lebih akurat untuk medan ini.",
};
const FREE_LIMITATIONS: Partial<Record<Flag, string>> = {
  tanpa_hr: "Tidak ada rekaman detak jantung, jadi zona tidak dapat dinilai.",
};

const BAD_RECORDING = "Detak jantungnya tidak terekam dengan baik, jadi angkanya mungkin tidak akurat.";
const BY_DURATION = "Sesinya dinilai dari durasi saja.";

/** Satu catatan untuk rekaman yang rusak, menurut sebabnya. */
export function describeRecording({ missingMin, isErratic }: Recording): string {
  if (isErratic) return t("Detak jantungnya beberapa kali melonjak tidak wajar, jadi angkanya mungkin tidak akurat.");
  if (missingMin === null) return t(BAD_RECORDING);
  return t("{minutes} menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat.", { minutes: missingMin });
}

/** Kalimat keterbatasan data, bukan dari AI. */
export function describeLimits({ flags, session, ride, day }: Pick<InsightFacts, "flags" | "session" | "ride" | "day">): string[] {
  const own = ride.recording ? [describeRecording(ride.recording)] : [];
  const isOffroad = flags.includes("mtb_pergelangan");
  if (session && session.zoneOk !== null) {
    return isOffroad || flags.includes("hr_rusak") || flags.includes("tanpa_hr") ? [...own, t("Ada ride singkat yang detak jantungnya tidak bisa dipakai, jadi ride itu tidak ikut dihitung di zona.")] : [];
  }
  // Satu alasan cukup: BR-INS-05 menang atas HR rusak (penilaiannya bukan durasi saja), dan HR rusak atas ride lain yang tanpa HR.
  const shown = flags.filter((flag) => !(isOffroad && flag === "hr_rusak") && !((isOffroad || flags.includes("hr_rusak")) && flag === "tanpa_hr"));
  const byDuration = session && shown.includes("hr_rusak") && (ride.recording || day.length < 2 ? t(BY_DURATION) : t("Detak jantung di ride lain hari itu tidak terekam dengan baik, jadi penilaian memakai durasi saja."));
  const broken = [...own, byDuration].filter(Boolean).join(" ");
  const texts = [...(broken ? [broken] : []), ...shown.flatMap((flag) => (session ? LIMITATIONS[flag] : FREE_LIMITATIONS[flag] ?? LIMITATIONS[flag]) ?? []).map((limit) => t(limit))];
  return session && isOffroad && ride.rpe === null ? [...texts, t("Isi rasa ride supaya penilaiannya lengkap.")] : texts;
}

function describeCause({ session, day }: InsightFacts): string | null {
  if (!session || session.hard || session.zoneOk !== false || day.length < 2) return null;
  const worst = day.reduce((a, b) => ((b.aboveZoneMin ?? 0) > (a.aboveZoneMin ?? 0) ? b : a));
  return worst.aboveZoneMin ? t("Yang paling lama di atas zona santai: ride {part}, {aboveZoneMin} menit.", { part: t(worst.part), aboveZoneMin: worst.aboveZoneMin }) : null;
}

/** Catatan yang wajib muncul apa pun kata AI: AC-INS-02 (tanjakan), AC-INS-05 (panas), EC-INS-01 (beban), dan ride panjang yang dipecah. */
export function describeNotes(facts: InsightFacts): string[] {
  const { flags, session, day } = facts;
  const longestGap = Math.max(0, ...day.map(({ gapMin }) => gapMin ?? 0));
  return [
    describeCause(facts),
    session?.kind === "ride_panjang" && session.durationOk && longestGap >= SHORT_BREAK_MIN && t("Total waktunya terpenuhi. Kalau sempat, sekali jalan lebih melatih daya tahan daripada dipecah."),
    flags.includes("lonjakan_ditoleransi") && t("Ada lonjakan singkat di atas zona, wajar di tanjakan, jadi tidak dihitung. Tipsnya: pindah ke gigi ringan sebelum menanjak."),
    flags.includes("panas") && t("Cuacanya panas. Panas menaikkan detak jantung walau usahamu sama."),
    facts.overrodeAlert && t("Kamu menjalani sesi asli walau ada peringatan lelah. Perhatikan badanmu besok."),
    flags.includes("beban_lebih") && t("Bebannya jauh di atas rencana hari itu. Ambil sesi berikutnya dengan santai."),
  ].filter((note): note is string => typeof note === "string");
}

/** Zona dari bagian yang terekam: fakta saja, tanpa menilai dan tanpa menebak bagian yang hilang. */
function describeRecorded({ ride: { zoneMin, recording } }: InsightFacts): string | null {
  if (!zoneMin || !recording) return null;
  const minutes = Math.max(...zoneMin);
  return t("Dari {recorded} menit di ride ini yang detaknya terekam, paling lama di Zona {zone}: {minutes} menit.", { recorded: recording.recordedMin, zone: zoneMin.indexOf(minutes) + 1, minutes });
}

function assess(facts: InsightFacts): string {
  const { session, day } = facts;
  if (!session) return [t("Ride ini di luar sesi program. Bebannya tetap dihitung."), describeRecorded(facts)].filter(Boolean).join(" ");
  const { durationOk, planMin, riddenMin, zoneOk, hard } = session;
  const zoneTarget = session.zoneTarget ?? "";
  const duration = durationOk ? t("Waktu gowesmu memenuhi rencana hari itu.") : t("Waktu gowesmu kurang {minutes} menit dari rencana.", { minutes: Math.max(1, planMin - riddenMin) });
  const zone = zoneOk === null ? describeRecorded(facts) : hard
    ? (zoneOk ? t("Blok beratnya kena di Zona {zoneTarget}.", { zoneTarget }) : t("Blok beratnya belum cukup lama di Zona {zoneTarget}.", { zoneTarget }))
    : (zoneOk ? t("Detak jantungmu terjaga santai.") : t("Detak jantungmu cukup lama di atas zona santai."));
  return [day.length > 1 && t("Dihitung dari {length} ride di hari itu.", { length: day.length }), duration, zone].filter(Boolean).join(" ");
}

function praise({ session }: InsightFacts): string {
  if (session?.zoneOk && !session.hard) return t("Kamu menahan diri untuk tetap santai. Itu yang membangun daya tahan.");
  if (session?.zoneOk) return t("Usahamu di blok berat kena sasaran.");
  if (session?.durationOk) return t("Kamu menjalani porsi waktu yang direncanakan sampai selesai.");
  return t("Kamu tetap meluangkan waktu untuk gowes, dan kebiasaan itu yang paling penting.");
}

function advise({ session, flags, ride }: InsightFacts): string {
  if (session?.zoneOk === false) {
    return session.hard ? t("Di blok berat berikutnya, naikkan usaha pelan-pelan lalu tahan sampai bloknya habis.") : t("Di sesi santai berikutnya, turunkan gigi lebih awal dan pelankan sampai kamu bisa ngobrol tanpa terengah.");
  }
  if (session && !session.durationOk) return t("Di sesi berikutnya, sisihkan waktu untuk {planMin} menit penuh, boleh dibagi dua kalau harimu padat.", { planMin: session.planMin });
  if (flags.includes("mtb_pergelangan")) return t("Untuk ride MTB atau gravel berikutnya, coba pakai chest strap supaya detak jantungmu terbaca lebih akurat.");
  if (flags.includes("hr_rusak") || flags.includes("tanpa_hr")) return t("Sebelum berangkat, pastikan sensor detak jantung menempel rapat dan sudah terbaca.");
  if (flags.includes("lonjakan_ditoleransi")) return t("Di tanjakan, pindah ke gigi ringan sebelum jalannya menanjak.");
  if (session?.zoneOk) {
    return session.hard ? t("Di sesi berat berikutnya, jaga usahamu rata dari blok pertama sampai terakhir.") : t("Di sesi santai berikutnya, pakai patokan yang sama: kamu masih bisa ngobrol tanpa terengah.");
  }
  if (ride.rpe === "berat" || ride.rpe === "sangat_berat") return t("Kalau kakimu mulai terasa berat, pindah ke gigi ringan lebih awal dan pelankan sebentar.");
  return t("Mulai {warmUp} lebih pelan, supaya badanmu panas dulu sebelum masuk ritme.", { warmUp: t(WARM_UP) });
}

function compare({ similar, ride }: InsightFacts): string | null {
  if (!similar) return null;
  const diff = ride.minutes - similar.minutes;
  const time = diff === 0 ? t("sama lamanya") : t(diff > 0 ? "{minutes} menit lebih lama" : "{minutes} menit lebih singkat", { minutes: Math.abs(diff) });
  const load = ride.load === null || similar.load === null ? "" : t(", bebannya {load} dibanding {before}", { load: ride.load, before: similar.load });
  return t("Dibanding ride serupa {daysAgo} hari sebelumnya: {time}{load}.", { daysAgo: similar.daysAgo, time, load });
}

/** Dipakai sampai AI selesai, dan bila AI gagal (NFR-REL-02). Tepat satu perbaikan (BR-INS-07). */
export const templateInsight = (facts: InsightFacts): InsightText => ({ assessment: assess(facts), good: praise(facts), improve: advise(facts), comparison: compare(facts) });
