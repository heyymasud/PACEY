import { BIKES, type Connection, type Device, type Goals, GOALS, HR_SENSORS, labelOf, type Profile, type Schedule, WEEKDAYS } from "@/entities/athlete";
import { formatShortDate } from "@/entities/training-day";
import { atTime } from "@/shared/lib";
import { type T } from "@/shared/i18n";

const EMPTY = "Belum diisi";

export function scheduleSummary(t: T, schedule: Schedule | null): string {
  if (!schedule) return t(EMPTY);
  const days = WEEKDAYS.flatMap((name, i) => (schedule.days[i]?.available ? [`${t(name)} ${schedule.days[i].maxMinutes}`] : []));
  if (days.length === 0) return t("Tidak ada hari yang bisa");
  const long = schedule.longRideWeekday === null ? "" : t(". Ride panjang {day}", { day: t(WEEKDAYS[schedule.longRideWeekday]) ?? "" });
  return t("{days} menit{long}, {time}", { days: days.join(", "), long, time: atTime(t, schedule.rideTime) });
}

export const pauseSummary = (t: T, since: string | null) => (since ? t("Dijeda sejak {shortDate}", { shortDate: formatShortDate(t, since) }) : t("Program berjalan"));

export function goalsSummary(t: T, goals: Goals | null): string {
  if (!goals) return t(EMPTY);
  return [goals.primary, ...(goals.secondary ? [goals.secondary] : [])].map((goal) => t(labelOf(GOALS, goal))).join(t(", lalu "));
}

export function profileSummary(t: T, profile: Profile | null): string {
  if (!profile) return t(EMPTY);
  const bikes = profile.bikes.map((bike) => t(labelOf(BIKES, bike))).join(", ");
  return t("Lahir {birthYear}, {weightKg} kg, {heightCm} cm. {kelurahan}, {kabkota}. {bikes}", { birthYear: profile.birthYear, weightKg: profile.weightKg.toLocaleString(t.locale), heightCm: profile.heightCm.toLocaleString(t.locale), kelurahan: profile.wilayah.kelurahan, kabkota: profile.wilayah.kabkota, bikes });
}

export function deviceSummary(t: T, device: Device | null): string {
  if (!device) return t(EMPTY);
  return [t(labelOf(HR_SENSORS, device.hrSensor)), device.deviceName].filter(Boolean).join(", ");
}

export const CONNECTION_SUMMARY: Record<Connection["status"], string> = {
  belum: "Belum terhubung",
  terhubung: "Terhubung",
  terputus: "Terputus, ride baru tidak masuk",
};
