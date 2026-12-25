"use client";

import { Award, LockKeyhole } from "lucide-react";
import { describeBadge, type Progress } from "@/entities/progress";
import { formatShortDate } from "@/entities/training-day";
import { useT } from "@/shared/i18n";
import { Panel } from "@/shared/ui";

/** Lencana yang sudah didapat lebih dulu, lalu yang belum beserta caranya (FR-GAM-04). */
export function BadgeList({ badges, rules }: { badges: Progress["badges"]; rules: Progress["badgeRules"] }) {
  const t = useT();
  return (
    <Panel title={t("Lencana")}>
      <ul>
        {badges.map(({ key, date }) => {
          const { name, how } = describeBadge(t, key, rules);
          const Icon = date ? Award : LockKeyhole;
          return (
            <li key={key} className="flex flex-wrap items-start gap-3 border-rule py-3 not-first:border-t first:pt-0 last:pb-0">
              <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${date ? "accent-fill" : "well text-muted"}`}><Icon size={date ? 22 : 18} /></span>
              <div className="min-w-[min(100%,9rem)] flex-1">
                <p className="text-lg font-semibold">{name}</p>
                <p className="text-base text-muted">{date ? t("Didapat {date}", { date: formatShortDate(t, date) }) : how}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
