import type { T } from "@/shared/i18n";
import type { SessionFueling } from "../model/types";

const joinIdeas = (t: T, ideas: string[]) => ideas.map((idea) => idea.toLowerCase()).join(", ").replace(/, ([^,]*)$/, ` ${t("atau")} $1`);

/** Kalimat minum yang disetujui pemilik 2026-12-23 (OQ-06). */
export function drinkText(t: T, { medical, drink: { sipEveryMin, mlPerHour, hot } }: SessionFueling["plan"]): string {
  const amount = mlPerHour ? t(", kira-kira {mlPerHour} ml per jam", { mlPerHour: mlPerHour.join("–") }) : "";
  const heat = !hot ? "" : mlPerHour ? ` ${t("Panas: minum lebih sering, dekati batas atas, dan pakai minuman elektrolit.")}` : ` ${t("Panas: minum lebih sering.")}`;
  return t("Minum beberapa teguk tiap {sipEveryMin} menit{amount}. Ikuti rasa haus, jangan dipaksa.{nilai}", { sipEveryMin: sipEveryMin.join("–"), amount, nilai: medical ? ` ${t("Kalau dokter membatasi cairanmu, ikuti dokter.")}` : heat });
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
