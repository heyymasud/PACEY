import { formatLongDay, type Session } from "@/entities/training-day";
import { type T } from "@/shared/i18n";

const DAY_MS = 86_400_000;
const FIRST_HARD_ZONE = 3;

/** "besok", atau nama harinya: "Sabtu". */
export const nameTarget = (t: T, today: string, target: string): string =>
  Date.parse(target) - Date.parse(today) === DAY_MS ? t("besok") : formatLongDay(t, target);

/** Sesi berat yang terlewat dicarikan hari lain oleh mesin aturan; sesi santai dilewati (BR-PRG-05). */
export const describeMissed = (t: T, { zoneTarget }: Pick<Session, "zoneTarget">): string =>
  t("Kalau dibiarkan, besok pagi sesi ini dicatat terlewat{nilai}.", { nilai: (zoneTarget ?? 0) >= FIRST_HARD_ZONE ? ` ${t("dan dicarikan hari lain bila ada")}` : "" });
