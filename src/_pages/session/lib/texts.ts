import { formatLongDate, SESSION_LABELS } from "@/entities/training-day";
import type { MoveOption } from "../model/types";
import { type T } from "@/shared/i18n";

export function describeMove(t: T, { date, swapKind }: MoveOption): { label: string; help: string } {
  const label = formatLongDate(t, date);
  if (swapKind === null) return { label, help: t("Belum ada sesi") };
  return { label, help: swapKind === "istirahat" ? t("Hari istirahat, ikut bertukar") : t("Bertukar dengan {nilai}", { nilai: t(SESSION_LABELS[swapKind]) }) };
}
