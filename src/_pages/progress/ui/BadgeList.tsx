"use client";

import { Award, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { describeBadge, type Progress } from "@/entities/progress";
import { formatShortDate } from "@/entities/training-day";
import { useT } from "@/shared/i18n";
import { Panel, Sheet } from "@/shared/ui";

type Badge = Progress["badges"][number];

/** Medali, yang sudah didapat lebih dulu; menekannya membuka cara mendapatkannya (FR-GAM-04). */
export function BadgeList({ badges, rules }: { badges: Badge[]; rules: Progress["badgeRules"] }) {
  const t = useT();
  const [picked, setPicked] = useState<Badge | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const detail = picked && describeBadge(t, picked.key, rules);
  return (
    <Panel title={t("Lencana")}>
      <ul className="-mx-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,5.75rem),1fr))] gap-1">
        {badges.map((badge) => {
          const Icon = badge.date ? Award : LockKeyhole;
          return (
            <li key={badge.key}>
              <button type="button" aria-haspopup="dialog" onClick={() => { setPicked(badge); setIsOpen(true); }} className="flex size-full flex-col items-center gap-2 rounded-control px-1 py-3 text-center transition-colors hover:bg-ink/5 active:bg-ink/10">
                <span aria-hidden className={`grid size-15 shrink-0 place-items-center rounded-full ${badge.date ? "accent-fill" : "well text-muted"}`}><Icon size={badge.date ? 28 : 20} /></span>
                <span className={`text-sm leading-tight wrap-anywhere ${badge.date ? "font-bold" : "font-medium text-muted"}`}>{describeBadge(t, badge.key, rules).name}{!badge.date && <span className="sr-only">, {t("belum didapat")}</span>}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} title={detail?.name ?? ""} subtitle={picked?.date ? t("Didapat {date}", { date: formatShortDate(t, picked.date) }) : t("Belum didapat")}><p>{detail?.how}</p></Sheet>
    </Panel>
  );
}
