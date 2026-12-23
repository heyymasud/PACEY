import { BIKES, type Connection, type Device, type Goals, GOALS, HR_SENSORS, labelOf, type Profile, type Schedule, WEEKDAYS } from "@/entities/athlete";
import { formatShortDate } from "@/entities/training-day";
import { formatTime } from "@/shared/lib";

const EMPTY = "Belum diisi";

export function scheduleSummary(schedule: Schedule | null): string {
  if (!schedule) return EMPTY;
  const days = WEEKDAYS.flatMap((name, i) => (schedule.days[i]?.available ? [`${name} ${schedule.days[i].maxMinutes}`] : []));
  if (days.length === 0) return "Tidak ada hari yang bisa";
  const long = schedule.longRideWeekday === null ? "" : `. Ride panjang ${WEEKDAYS[schedule.longRideWeekday]}`;
  return `${days.join(", ")} menit${long}, jam ${formatTime(schedule.rideTime)}`;
}

export const pauseSummary = (since: string | null) => (since ? `Dijeda sejak ${formatShortDate(since)}` : "Program berjalan");

export function goalsSummary(goals: Goals | null): string {
  if (!goals) return EMPTY;
  return [goals.primary, ...(goals.secondary ? [goals.secondary] : [])].map((goal) => labelOf(GOALS, goal)).join(", lalu ");
}

export function profileSummary(profile: Profile | null): string {
  if (!profile) return EMPTY;
  const bikes = profile.bikes.map((bike) => labelOf(BIKES, bike)).join(", ");
  return `Lahir ${profile.birthYear}, ${profile.weightKg.toLocaleString("id-ID")} kg, ${profile.heightCm.toLocaleString("id-ID")} cm. ${profile.wilayah.kelurahan}, ${profile.wilayah.kabkota}. ${bikes}`;
}

export function deviceSummary(device: Device | null): string {
  if (!device) return EMPTY;
  return [labelOf(HR_SENSORS, device.hrSensor), device.deviceName].filter(Boolean).join(", ");
}

export const CONNECTION_SUMMARY: Record<Connection["status"], string> = {
  belum: "Belum terhubung",
  terhubung: "Terhubung",
  terputus: "Terputus, ride baru tidak masuk",
};
