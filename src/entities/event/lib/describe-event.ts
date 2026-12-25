import type { T } from "@/shared/i18n";
import { EVENT_KINDS } from "../config/kinds";
import type { EventDraft } from "../model/types";

/** "Minggu, 14 Maret 2027": event bisa jatuh di tahun lain, jadi tahunnya selalu tertulis. */
export const formatEventDate = (t: T, date: string) => new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date}T00:00:00Z`));

/** "Gran fondo 100 km, naik 1.200 m". */
export function describeCourse(t: T, { kind, distanceKm, elevationM }: Pick<EventDraft, "kind" | "distanceKm" | "elevationM">): string {
  const number = (value: number) => value.toLocaleString(t.locale);
  const label = t(EVENT_KINDS.find(({ value }) => value === kind)?.label ?? "");
  const course = t("{kind} {km} km", { kind: label, km: number(distanceKm) });
  return elevationM === null ? course : `${course}, ${t("naik {meters} m", { meters: number(elevationM) })}`;
}

export function countdown(t: T, daysUntil: number): string {
  if (daysUntil === 0) return t("Hari ini");
  if (daysUntil === 1) return t("Besok");
  return daysUntil > 0 ? t("{count} hari lagi", { count: daysUntil }) : t("Sudah lewat");
}
