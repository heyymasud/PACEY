"use client";

import { CalendarSearch, ListRestart, Route, ShieldCheck } from "lucide-react";
import { useT } from "@/shared/i18n";
import { useAction } from "@/shared/lib";
import { ListRow, Panel, StatusBanner } from "@/shared/ui";
import { saveSafeFinish } from "../api/event-api";
import { describeEarliest, describeReadiness } from "../lib/event-texts";
import { type FormStart, shorten } from "../lib/form-values";
import type { EventDetail, Readiness } from "../model/types";

type ReadinessPanelProps = { readiness: Readiness; event: EventDetail["event"]; /** Membuka formulir dengan angka usulannya. */ onAdjust: (start: FormStart) => void; onChanged: (message: string) => Promise<void> };

function ShortTime({ readiness, event, onAdjust, onChanged }: ReadinessPanelProps & { readiness: Extract<Readiness, { status: "terlalu_singkat" }> }) {
  const t = useT();
  const { title, text } = describeReadiness(t, readiness);
  const { shorterKm, earliestDate } = readiness;
  const { pending, run } = useAction(async () => {
    await saveSafeFinish(event.id, !event.safeFinish);
    await onChanged(event.safeFinish ? t("Pilihan finish dengan aman dibatalkan.") : t("Tersimpan. Rencana hari H-mu dibuat pelan dari awal sampai akhir."));
  });
  return (
    <StatusBanner tone="perhatian" title={title}>
      <p className="text-base">{text}</p>
      {event.safeFinish && <p className="mt-2 text-lg font-semibold">{t("Kamu memilih lanjut dengan target finish dengan aman.")}</p>}
      <div className="-mx-5 mt-4 divide-y divide-rule border-y border-rule">
        {!event.safeFinish && shorterKm !== null && <ListRow icon={Route} label={t("Pilih jarak lebih pendek")} detail={t("Sekitar {km} km", { km: shorterKm })} onClick={() => onAdjust(shorten(event, shorterKm))} />}
        {!event.safeFinish && earliestDate !== null && <ListRow icon={CalendarSearch} label={t("Cari tanggal lebih jauh")} detail={describeEarliest(t, earliestDate)} onClick={() => onAdjust({ ...event, date: earliestDate })} />}
        <ListRow icon={event.safeFinish ? ListRestart : ShieldCheck} hasChevron={false} pending={pending} onClick={() => run()} label={event.safeFinish ? t("Batalkan pilihan ini") : t("Lanjut, targetnya finish dengan aman")} />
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
  return <Panel title={t("Kesiapan: {title}", { title: title.toLowerCase() })}><p className="max-w-prose text-base">{text}</p></Panel>;
}
