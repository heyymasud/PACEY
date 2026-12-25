"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { countdown, describeCourse, formatEventDate } from "@/entities/event";
import { eventPath, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { useLoad } from "@/shared/lib";
import { BackLink, Button, ButtonLink, Columns, ConfirmAction, LoadFailure, Panel, StaleNotice, StatusBanner, TITLE_CLASS } from "@/shared/ui";
import { cancelEvent, fetchEvent } from "../api/event-api";
import { formatDuration } from "../lib/event-texts";
import type { FormStart } from "../lib/form-values";
import type { EventDetail } from "../model/types";
import { EventForm } from "./EventForm";
import { RacePlanPanels } from "./RacePlanPanels";
import { ReadinessPanel } from "./ReadinessPanel";
import { ResultPanel } from "./ResultPanel";
import { RoadPanel } from "./RoadPanel";
import { RoutePanel } from "./RoutePanel";

function BodyNotice({ locked, alert }: Pick<EventDetail, "locked" | "alert">) {
  const t = useT();
  const action = <ButtonLink href={ROUTES.home}>{t("Lihat di Hari ini")}</ButtonLink>;
  if (locked) return <StatusBanner tone="terkunci" title={t("Programmu terkunci")} action={action}>{t("Rencana hari H tidak ditampilkan sampai dokter mengizinkanmu berlatih lagi.")}</StatusBanner>;
  if (!alert) return null;
  return alert.level === "kuning"
    ? <StatusBanner tone="perhatian" title={t("Badanmu memberi tanda lelah")} action={action}>{t("Perhatikan rasa badanmu sampai hari H, dan jangan ragu memilih jarak yang lebih pendek.")}</StatusBanner>
    : <StatusBanner tone={alert.level === "merah" ? "bahaya" : "istirahat"} title={t("Istirahat dulu")} action={action}>{t("Badanmu butuh pulih. Ikut event dalam kondisi ini berisiko; tidak berangkat juga pilihan yang baik.")}</StatusBanner>;
}

type ContentProps = { detail: EventDetail; onAdjust: (start: FormStart) => void; onChanged: (message: string) => Promise<void> };

/** Yang paling dibutuhkan saat itu selalu teratas: hasil, lalu rencana hari H, lalu kesiapan. */
function EventContent({ detail, onAdjust, onChanged }: ContentProps) {
  const t = useT();
  const { event, today, locked, estimateMin, readiness, road, alert, plan, result } = detail;
  const isPast = event.daysUntil < 0;
  const route = event.route && event.route.profile.length > 1 && <RoutePanel route={event.route} />;
  const roadPanel = !isPast && <RoadPanel road={road} today={today} />;
  if (plan && !result) return (
    <>
      <BodyNotice locked={locked} alert={alert} />
      <RacePlanPanels plan={plan} estimateMin={estimateMin} stationsKm={event.waterStationsKm} safeFinish={event.safeFinish}>{route}{roadPanel}</RacePlanPanels>
    </>
  );
  return (
    <>
      {!isPast && <BodyNotice locked={locked} alert={alert} />}
      {(isPast || result) && <ResultPanel result={result} estimateMin={estimateMin} isMain={event.isMain} />}
      <Columns
        start={<>
          {readiness && <ReadinessPanel readiness={readiness} event={event} onAdjust={onAdjust} onChanged={onChanged} />}
          {readiness && !locked && <Panel title={t("Rencana hari H")}><p className="max-w-prose text-lg">{t("Muncul 3 hari sebelum event: seberapa cepat, kapan makan dan minum, cuaca, dan barang bawaan.")}</p></Panel>}
          {!readiness && route}
        </>}
        end={<>{roadPanel}{readiness && route}</>}
      />
    </>
  );
}

/** Satu event dari mendaftar sampai selesai (FR-EVT-01…08, UF-12). */
export function EventView({ id, isReplanned }: { id: string; isReplanned: boolean }) {
  const t = useT();
  const router = useRouter();
  const { data, error, stale, refresh, retry } = useLoad(useCallback(() => fetchEvent(id), [id]));
  const replanned = t("Tersimpan. Program minggu ini sedang disusun ulang; lihat sebentar lagi di Hari ini.");
  const [notice, setNotice] = useState(isReplanned ? replanned : "");
  /** Isian awal formulir ubah; null = tertutup. */
  const [draft, setDraft] = useState<FormStart | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  async function showChange(message: string) {
    setNotice(message);
    setDraft(null);
    if (await refresh()) titleRef.current?.focus(); // gagal: StaleNotice yang memberi tahu dan mengambil fokus
  }
  function openForm(start: FormStart) {
    setNotice("");
    setDraft(start);
  }
  function closeForm() {
    setDraft(null);
    titleRef.current?.focus();
  }
  async function cancel() {
    await cancelEvent(id);
    router.push(ROUTES.events);
  }

  const event = data?.event;
  return (
    <>
      <BackLink href={ROUTES.events}>{t("Event")}</BackLink>
      <h1 ref={titleRef} tabIndex={-1} className={`mt-5 wrap-anywhere outline-none ${TITLE_CLASS}`}>{event?.name ?? t("Event")}</h1>
      {data && event && (
        <div className="mt-2 text-lg">
          <p className="font-bold">{formatEventDate(t, event.date)}. {countdown(t, event.daysUntil)}.</p>
          <p className="text-muted">{describeCourse(t, event)}, {t("perkiraan {duration}", { duration: formatDuration(t, data.estimateMin) })}. {event.isMain ? t("Event utama") : t("Event latihan")}.</p>
        </div>
      )}
      <p role="status" className={notice ? "mt-4 glass px-5 py-4 text-lg font-semibold" : "sr-only"}>{notice}</p>
      {data && stale > 0 && <div className="mt-4"><StaleNotice failures={stale} onRefresh={refresh} /></div>}
      <div data-wide className="mt-6 flex flex-col gap-6">
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Event itu tidak ada")} missingText={t("Mungkin sudah dibatalkan.")} /> : <div role="status" aria-label={t("Memuat")} className="h-72 surface" />)}
        {data && event && draft && (
          <Panel title={t("Ubah event")}>
            <EventForm key={`${draft.distanceKm}-${draft.date}`} eventId={id} today={data.today} initial={draft} otherMain={data.otherMain} takesFocus onCancel={closeForm}
              onSaved={async ({ replan }) => { window.history.replaceState(null, "", eventPath(id)); await showChange(replan ? replanned : t("Tersimpan.")); }} />
          </Panel>
        )}
        {data && !draft && <EventContent detail={data} onAdjust={openForm} onChanged={showChange} />}
        {event && !draft && event.daysUntil >= 0 && (
          <div className="flex flex-col items-start gap-3">
            <Button onClick={() => openForm(event)}>{t("Ubah event")}</Button>
            <ConfirmAction label={t("Batalkan event")} confirmLabel={t("Ya, batalkan")} pendingLabel={t("Membatalkan…")} variant="bahaya" onConfirm={cancel}>
              <p>{t("Event ini dihapus dari daftarmu dan programmu kembali seperti biasa. Pendaftaranmu ke penyelenggara tidak ikut batal.")}</p>
            </ConfirmAction>
          </div>
        )}
      </div>
    </>
  );
}
