import type { ReactNode } from "react";

const COLUMN = "flex min-w-0 flex-1 flex-col gap-6 empty:hidden";

/** Berurutan di HP, berdampingan di desktop. Kolom yang kosong hilang dan sisanya selebar layar. Induknya diberi `data-wide` supaya layarnya melebar (AppShell). */
export function Columns({ start, end }: { start: ReactNode; end: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
      <div className={COLUMN}>{start}</div>
      <div className={COLUMN}>{end}</div>
    </div>
  );
}
