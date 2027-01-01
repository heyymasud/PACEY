import type { T } from "@/shared/i18n";
import type { SessionFueling } from "../model/types";
import { formatAmount } from "./format";

const joinIdeas = (t: T, ideas: string[]) => ideas.map((idea) => idea.toLowerCase()).join(", ").replace(/, ([^,]*)$/, ` ${t("atau")} $1`);

type Sip = { every: string; what: string };
type Plan = SessionFueling["plan"];

/** Minuman berkarbo dibagi rata per beberapa menit, bukan dihabiskan sekaligus (BR-FUE-08). */
export const drinkSip = (t: T, { name, portionDesc, minutesPerPortion, sipsPerPortion }: NonNullable<NonNullable<Plan["carbs"]>["drink"]>): Sip => ({
  every: t("Tiap {minutes} menit", { minutes: minutesPerPortion / sipsPerPortion }),
  what: `${name}, ${formatAmount(t, { portions: 1 / sipsPerPortion, portionDesc })}`,
});

/** Air putih lebih jarang bila sudah ada minuman berkarbo, supaya totalnya tetap di kisaran cairan (BR-FUE-09). */
export const waterSip = (t: T, { carbs, drink }: Plan): Sip => carbs?.drink
  ? { every: t("Tiap {minutes} menit", { minutes: 30 }), what: t("Air putih, 2–3 teguk") }
  : { every: t("Tiap {minutes} menit", { minutes: drink.sipEveryMin.join("–") }), what: t("Air putih, beberapa teguk") };

/** Catatan minum (OQ-06). */
export function drinkNote(t: T, { medical, drink: { mlPerHour, hot } }: Plan): string {
  const total = mlPerHour && t("Total minum kira-kira {mlPerHour} ml per jam.", { mlPerHour: mlPerHour.join("–") });
  const heat = hot && (mlPerHour ? t("Panas: minum lebih sering, dekati batas atas, dan pakai minuman elektrolit.") : t("Panas: minum lebih sering."));
  return [t("Tambah kalau haus, jangan dipaksa."), total, medical ? t("Kalau dokter membatasi cairanmu, ikuti dokter.") : heat].filter(Boolean).join(" ");
}

type Stop = NonNullable<SessionFueling["plan"]["carbs"]>["stops"][number];

/** Makan dan water station menurut km; `stop` null = water station. */
export function routeStops(stops: Stop[], stationsKm: number[]): { km: number; stop: Stop | null }[] {
  return [...stationsKm.map((km) => ({ km, stop: null })), ...stops.map((stop) => ({ km: stop.km ?? 0, stop }))].sort((a, b) => a.km - b.km);
}

export function preRideText(t: T, { kind, ideas }: SessionFueling["preRide"]): string {
  const example = ideas.length > 0 ? t(", misalnya {ideas}", { ideas: joinIdeas(t, ideas) }) : "";
  return kind === "camilan" ? t("Camilan ringan 30–60 menit sebelum berangkat{example}.", { example }) : t("Makan seperti biasa 2–3 jam sebelum berangkat{example}.", { example });
}
