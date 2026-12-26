"use client";

import { resetFuelLevel } from "@/entities/fuel-item";
import { ConfirmAction } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** Level Terlatih dan jalan pulangnya (FR-FUE-06). Level Standar tidak perlu disebut. */
export function LevelRow({ onReset }: { onReset: () => Promise<unknown> }) {
  const t = useT();
  return (
    <section className="flex flex-col items-start gap-3 surface px-5 py-4">
      <h2 className="type-heading">{t("Level: Terlatih")}</h2>
      <p className="max-w-prose text-base">{t("Untuk ride di atas 2,5 jam, batasnya 90 g karbo per jam.")}</p>
      <ConfirmAction label={t("Kembali ke Standar")} title={t("Kembali ke level Standar?")} confirmLabel={t("Kembali ke Standar")} pendingLabel={t("Mengubah…")} onConfirm={async () => { await resetFuelLevel(); await onReset(); }}>
        <p>{t("Batasnya turun lagi ke 60 g per jam. Level Terlatih baru ditawarkan lagi setelah 8 minggu.")}</p>
      </ConfirmAction>
    </section>
  );
}
