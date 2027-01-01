// Kalimat insight dari mesin aturan (PRD § 8.4, FR-INS-07, NFR-REL-02): keterbatasan data dan catatan wajib. Ulasannya di review.ts. Fungsi murni.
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
export type InsightFacts = {
  /** null = ride bebas (BR-INS-08). */
  session: { label: Label; kind: SessionKind; hard: boolean; planMin: number; riddenMin: number; durationOk: boolean; zonePct: number | null; zoneOk: boolean | null; zoneTarget: number | null } | null;
  flags: Flag[];
  ride: { minutes: number; km: number | null; load: number | null; /** Hanya dari detak yang terekam. */ zoneMin: number[] | null; /** Terisi = rekamannya rusak: zonanya diceritakan, tidak dinilai (BR-INS-06). */ recording: Recording | null; rpe: Rpe | null };
  /** Semua ride sepeda di hari itu, urut waktu. */
  day: DayRide[];
  /** Ada ride yang kecepatan dan tanjakannya tidak sejajar dengan detaknya (BR-INS-09): keduanya tidak boleh disebut sebagai sebab detak naik. */
  isPauseShifted?: boolean;
  /** Hari itu pengguna memilih "tetap jalankan sesi asli" (EC-SAF-01). Hanya untuk catatan mesin aturan. */
  overrodeAlert?: boolean;
};

/** Jeda sependek ini masih terasa sebagai satu gowes yang sempat berhenti. */
const SHORT_BREAK_MIN = 60;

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
    flags.includes("lonjakan_ditoleransi") && (facts.isPauseShifted ? t("Ada lonjakan singkat di atas zona, jadi tidak dihitung.") : t("Ada lonjakan singkat di atas zona, wajar di tanjakan, jadi tidak dihitung. Tipsnya: pindah ke gigi ringan sebelum menanjak.")),
    flags.includes("panas") && t("Cuacanya panas. Panas menaikkan detak jantung walau usahamu sama."),
    facts.overrodeAlert && t("Kamu menjalani sesi asli walau ada peringatan lelah. Perhatikan badanmu besok."),
    flags.includes("beban_lebih") && t("Bebannya jauh di atas rencana hari itu. Ambil sesi berikutnya dengan santai."),
  ].filter((note): note is string => typeof note === "string");
}
