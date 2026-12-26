/** Nilai pendek di kanan baris Profil; lengkapnya di lembarnya. */
import { type Connection, type Device, type Goals, GOALS, HR_SENSORS, labelOf, type Schedule } from "@/entities/athlete";
import { formatShortDate } from "@/entities/training-day";
import { type T } from "@/shared/i18n";

const EMPTY = "Belum diisi";

export function scheduleSummary(t: T, schedule: Schedule | null): string {
  if (!schedule) return t(EMPTY);
  const days = schedule.days.filter(({ available }) => available);
  if (days.length === 0) return t("Tidak ada hari yang bisa");
  return t("{days} hari", { days: days.length });
}

export const pauseSummary = (t: T, since: string) => t("Dijeda sejak {shortDate}", { shortDate: formatShortDate(t, since) });

export const goalsSummary = (t: T, goals: Goals | null): string => t(goals ? labelOf(GOALS, goals.primary) : EMPTY);

export const deviceSummary = (t: T, device: Device | null): string => t(device ? labelOf(HR_SENSORS, device.hrSensor) : EMPTY);

export const CONNECTION_SUMMARY: Record<Connection["status"], string> = {
  belum: "Belum terhubung",
  terhubung: "Terhubung",
  terputus: "Terputus",
};
