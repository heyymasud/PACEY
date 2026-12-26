"use client";

import { useT } from "../i18n";

/** Kerangka daftar saat memuat: bentuknya sama dengan ListRow, jadi isinya tidak melompat saat datang. */
export function ListSkeleton({ rows = 4, groups = 1 }: { rows?: number; groups?: number }) {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-5">
      {Array.from({ length: groups }, (_, group) => (
        <div key={group} className="surface divide-y divide-rule overflow-hidden">
          {Array.from({ length: rows }, (_, row) => (
            <div key={row} className="flex min-h-18 items-center gap-3.5 px-5">
              <span className="well size-10 shrink-0 rounded-full" />
              <span className="flex flex-1 flex-col gap-2"><span className="h-4 w-2/5 rounded-full bg-ink/12" /><span className="h-3 w-3/4 rounded-full bg-ink/7" /></span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
