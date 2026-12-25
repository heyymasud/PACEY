import type { T } from "@/shared/i18n";
import type { BadgeKey, BadgeRules } from "../model/types";

export function describeBadge(t: T, key: BadgeKey, { rideKm, climbM, totalKm, weeks }: BadgeRules): { name: string; how: string } {
  const number = (value: number) => value.toLocaleString(t.locale);
  switch (key) {
    case "sesi_pertama": return { name: t("Sesi pertama"), how: t("Jalani satu sesi program.") };
    case "ride_jauh": return { name: t("{km} km dalam satu ride", { km: number(rideKm) }), how: t("Tempuh jaraknya tanpa memecah ride.") };
    case "tanjakan": return { name: t("Tanjakan pertama"), how: t("Naik total {meters} m dalam satu ride.", { meters: number(climbM) }) };
    case "konsisten_1": return { name: t("{count} minggu konsisten", { count: weeks[0] }), how: t("Jalani sebagian besar sesimu, {count} minggu berturut-turut. Minggu jeda tidak memutusnya.", { count: weeks[0] }) };
    case "konsisten_2": return { name: t("{count} minggu konsisten", { count: weeks[1] }), how: t("Jalani sebagian besar sesimu, {count} minggu berturut-turut. Minggu jeda tidak memutusnya.", { count: weeks[1] }) };
    case "event": return { name: t("Event selesai"), how: t("Selesaikan satu event yang kamu catat di PACEY.") };
    case "total_km": return { name: t("Total {km} km", { km: number(totalKm) }), how: t("Jumlah semua ride sejak program pertamamu.") };
  }
}
