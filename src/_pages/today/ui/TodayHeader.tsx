"use client";

import { useAccount } from "@/entities/athlete";
import { formatLongDate } from "@/entities/training-day";
import { useT } from "@/shared/i18n";
import { AppHeader } from "@/widgets/app-shell";

/** Sapaan dengan nama depan; tanpa nama, judulnya nama layar. */
export function TodayHeader({ date }: { date?: string }) {
  const t = useT();
  const name = useAccount().account?.name.split(/\s+/)[0];
  return <AppHeader title={name ? t("Hai, {name}", { name }) : t("Hari ini")} detail={date && formatLongDate(t, date)} />;
}
