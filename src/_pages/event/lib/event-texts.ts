import { formatEventDate } from "@/entities/event";
import { type T } from "@/shared/i18n";
import type { CarbLoad, Climb, EventResult, Readiness, RoadStage, Route } from "../model/types";

const HOUR = 60;
/** 310 → "5 jam 10 menit". */
export function formatDuration(t: T, minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / HOUR), minutes % HOUR];
  if (hours === 0) return t("{minutes} menit", { minutes: rest });
  return rest === 0 ? t("{hours} jam", { hours }) : t("{hours} jam {minutes} menit", { hours, minutes: rest });
}

export function describeReadiness(t: T, readiness: Readiness): { title: string; text: string } {
  const { status, neededCtl: needed } = readiness;
  if (status === "tidak_diketahui") return { title: t("Belum bisa dinilai"), text: t("Data kebugaranmu belum ada. Kesiapanmu dinilai setelah ride-mu masuk dari intervals.icu.") };
  const ctl = Math.round(readiness.ctl);
  if (status === "terlalu_singkat") return { title: t("Waktunya terlalu singkat"), text: t("Kebugaranmu {ctl}. Untuk event ini kira-kira perlu {needed}, dan itu belum tercapai dengan kenaikan yang aman.", { ctl, needed }) };
  return { title: t("Waktunya cukup"), text: ctl >= needed ? t("Kebugaranmu {ctl}. Untuk event ini kira-kira perlu {needed}, jadi kamu sudah di sana. Tinggal dijaga.", { ctl, needed }) : t("Kebugaranmu {ctl}. Untuk event ini kira-kira perlu {needed}, dan itu tercapai dengan kenaikan yang aman.", { ctl, needed }) };
}

export const STAGE_TEXTS: Record<RoadStage["stage"], { name: string; meaning: string }> = {
  latihan: { name: "Latihan", meaning: "Beban naik bertahap, dengan minggu pemulihan seperti biasa." },
  puncak: { name: "Puncak", meaning: "Latihan paling mirip event-mu." },
  taper: { name: "Taper", meaning: "Latihan dipendekkan supaya kakimu segar. Memang terasa kurang, dan itu disengaja." },
  event: { name: "Hari H", meaning: "Mulai pelan, makan dan minum sesuai rencana." },
  pemulihan: { name: "Pemulihan", meaning: "Ride ringan sampai badanmu pulih." },
};
/** Tahap yang sedang berjalan: yang terakhir dimulai. */
export const currentStage = (road: RoadStage[], today: string): RoadStage | undefined => road.findLast(({ date }) => date <= today);

export function describeClimb(t: T, { fromKm, toKm, gainM, gradePct }: Climb): string {
  const number = (value: number) => value.toLocaleString(t.locale);
  return t("Km {from}–{to}: naik {gain} m, rata-rata {grade}%", { from: number(fromKm), to: number(toKm), gain: number(gainM), grade: number(gradePct) });
}

export const PROFILE_CHART = { width: 100, height: 40 } as const;
/** Titik garis elevasi: x menurut km, y dari terendah ke tertinggi. */
export function profileLine(profile: Route["profile"]): { points: [x: number, y: number][]; low: number; high: number } {
  const heights = profile.map(({ m }) => m);
  const [low, high, length] = [Math.min(...heights), Math.max(...heights), profile.at(-1)?.km ?? 0];
  const points = profile.map(({ km, m }): [number, number] => [length === 0 ? 0 : (km / length) * PROFILE_CHART.width, high === low ? PROFILE_CHART.height / 2 : (1 - (m - low) / (high - low)) * PROFILE_CHART.height]);
  return { points, low, high };
}

export function describeCarbLoad(t: T, load: CarbLoad): string {
  if (load.kind === "porsi") return t("Tambah {count} porsi nasi, roti, atau kentang dari biasanya, dibagi ke beberapa kali makan.", { count: load.extraPortions });
  const { gPerKg, hours, gramsPerDay } = load;
  const amount = gramsPerDay ? t("Kira-kira {grams} g karbo per hari", { grams: gramsPerDay.join("–") }) : t("{perKg} g karbo per kg berat badan per hari", { perKg: gPerKg.join("–") });
  return t("{amount}, selama {hours} jam sebelum event. Kurangi kalau perutmu tidak nyaman.", { amount, hours: hours.join("–") });
}

export function describeResult(t: T, { minutes, km, isFinished, pacing }: EventResult, estimateMin: number): { title: string; compare: string; pacing: string } {
  const values = { km: km.toLocaleString(t.locale), duration: formatDuration(t, minutes) };
  return {
    title: isFinished ? t("Selesai {km} km dalam {duration}", values) : t("{km} km dalam {duration}", values),
    compare: t("Perkiraan untuk seluruh rute: {duration}.", { duration: formatDuration(t, estimateMin) }),
    pacing: pacing === null ? t("Pacing belum bisa dinilai karena data detaknya tidak ada atau kurang akurat.")
      : pacing.isTooHard ? t("{minutes} menit di zona tinggi, lebih lama dari yang disarankan. Lain kali mulai lebih pelan.", { minutes: pacing.highMin })
        : t("Pacing-mu terjaga: {minutes} menit di zona tinggi.", { minutes: pacing.highMin }),
  };
}

export const describeEarliest = (t: T, date: string) => t("Paling cepat {date}", { date: formatEventDate(t, date) });
