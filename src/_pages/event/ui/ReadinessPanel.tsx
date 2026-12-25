"use client";

import { useT } from "@/shared/i18n";
import { useSubmit } from "@/shared/lib";
import { Button, Panel, StatusBanner } from "@/shared/ui";
import { saveSafeFinish } from "../api/event-api";
import { describeEarliest, describeReadiness } from "../lib/event-texts";
import { type FormStart, shorten } from "../lib/form-values";
import type { EventDetail, Readiness } from "../model/types";

type ReadinessPanelProps = { readiness: Readiness; event: EventDetail["event"]; /** Membuka formulir dengan angka usulannya. */ onAdjust: (start: FormStart) => void; onChanged: (message: string) => Promise<void> };

function ShortTime({ readiness, event, onAdjust, onChanged }: ReadinessPanelProps & { readiness: Extract<Readiness, { status: "terlalu_singkat" }> }) {
  const t = useT();
  const { title, text } = describeReadiness(t, readiness);
  const { shorterKm, earliestDate } = readiness;
  const { pending, submit, message } = useSubmit(async () => {
    await saveSafeFinish(event.id, !event.safeFinish);
    await onChanged(event.safeFinish ? t("Pilihan finish dengan aman dibatalkan.") : t("Tersimpan. Rencana hari H-mu dibuat pelan dari awal sampai akhir."));
  });
  return (
    <StatusBanner tone="perhatian" title={title}>
      <p className="text-lg">{text}</p>
      {event.safeFinish && <p className="mt-2 text-lg font-semibold">{t("Kamu memilih lanjut dengan target finish dengan aman.")}</p>}
      <div className="mt-4 flex flex-col items-start gap-3">
        {!event.safeFinish && shorterKm !== null && <Button onClick={() => onAdjust(shorten(event, shorterKm))}>{t("Pilih jarak lebih pendek, sekitar {km} km", { km: shorterKm })}</Button>}
        {!event.safeFinish && earliestDate !== null && <div><Button onClick={() => onAdjust({ ...event, date: earliestDate })}>{t("Cari tanggal lebih jauh")}</Button><p className="mt-1 text-base text-muted">{describeEarliest(t, earliestDate)}</p></div>}
        <Button variant={event.safeFinish ? "teks" : "biasa"} onClick={submit} pendingLabel={pending && t("Menyimpan…")}>{event.safeFinish ? t("Batalkan pilihan ini") : t("Lanjut, targetnya finish dengan aman")}</Button>
        {message && <p role="alert" className="text-danger">{message}</p>}
      </div>
      <p className="mt-4">{t("Apa pun pilihanmu, latihannya tetap naik bertahap.")}</p>
    </StatusBanner>
  );
}

/** Cek kesiapan (FR-EVT-02, BR-EVT-04). */
export function ReadinessPanel({ readiness, ...props }: ReadinessPanelProps) {
  const t = useT();
  if (readiness.status === "terlalu_singkat") return <ShortTime readiness={readiness} {...props} />;
  const { title, text } = describeReadiness(t, readiness);
  return <Panel title={t("Kesiapan: {title}", { title: title.toLowerCase() })}><p className="max-w-prose text-lg">{text}</p></Panel>;
}
