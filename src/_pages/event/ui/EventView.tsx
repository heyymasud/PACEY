"use client";

import { CalendarX2, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { countdown, describeCourse, formatEventDate } from "@/entities/event";
import { eventPath, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { showToast, useLoad } from "@/shared/lib";
import { ActionSheet, ButtonLink, Columns, ConfirmDialog, LoadFailure, MoreButton, PageHeader, Panel, Sheet, StaleNotice, StatusBanner } from "@/shared/ui";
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
          {readiness && !locked && <Panel title={t("Rencana hari H")}><p className="max-w-prose text-base">{t("Muncul 3 hari sebelum event: seberapa cepat, kapan makan dan minum, cuaca, dan barang bawaan.")}</p></Panel>}
          {!readiness && route}
        </>}
        end={<>{roadPanel}{readiness && route}</>}
      />
    </>
  );
}

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-8">
      <div className="h-32 surface" />
      <Columns start={<div className="h-48 surface" />} end={<div className="h-64 surface" />} />
    </div>
  );
}

/** Satu event dari mendaftar sampai selesai (FR-EVT-01…08, UF-12). */
export function EventView({ id, isReplanned }: { id: string; isReplanned: boolean }) {
  const t = useT();
  const router = useRouter();
  const { data, error, stale, refresh, retry } = useLoad(useCallback(() => fetchEvent(id), [id]));
  const replanned = t("Tersimpan. Program minggu ini sedang disusun ulang; lihat sebentar lagi di Hari ini.");
  const [open, setOpen] = useState<"aksi" | "ubah" | "batal" | null>(null);
  /** Isian awal formulir ubah: event-nya, atau angka usulan kesiapan. */
  const [draft, setDraft] = useState<FormStart | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Baru ditambahkan: kabarnya sekali saja, jadi tandanya dibuang dari alamat.
  useEffect(() => {
    if (!isReplanned) return;
    showToast(replanned);
    window.history.replaceState(null, "", eventPath(id));
  }, [isReplanned, replanned, id]);

  const close = () => setOpen(null);
  async function showChange(message: string) {
    close();
    showToast(message);
    if (await refresh()) titleRef.current?.focus(); // gagal: StaleNotice yang memberi tahu dan mengambil fokus
  }
  function openForm(start: FormStart) {
    setDraft(start);
    setOpen("ubah");
  }
  async function cancel() {
    await cancelEvent(id);
    showToast(t("Event dibatalkan. Programmu kembali seperti biasa."));
    router.replace(ROUTES.events);
  }

  const event = data?.event;
  return (
    <>
      <PageHeader back={ROUTES.events} titleRef={titleRef} title={event?.name ?? t("Event")} detail={event && formatEventDate(t, event.date)} actions={event && event.daysUntil >= 0 && <MoreButton label={t("Ubah event")} onClick={() => setOpen("aksi")} />} />
      <div data-wide className="flex flex-col gap-8">
        {data && event && (
          <section className="hero p-5 wrap-anywhere">
            <p className="type-hero">{countdown(t, event.daysUntil)}</p>
            <p className="mt-2 text-base text-muted">{describeCourse(t, event)}, {t("perkiraan {duration}", { duration: formatDuration(t, data.estimateMin) })}. {event.isMain ? t("Event utama") : t("Event latihan")}.</p>
          </section>
        )}
        {data && stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Event itu tidak ada")} missingText={t("Mungkin sudah dibatalkan.")} /> : <Skeleton />)}
        {data && <EventContent detail={data} onAdjust={openForm} onChanged={showChange} />}
      </div>
      {data && event && (
        <>
          <ActionSheet
            open={open === "aksi"} onClose={close} title={event.name} subtitle={formatEventDate(t, event.date)}
            actions={[
              { icon: Pencil, label: t("Ubah event"), detail: t("Tanggal, jarak, rute, dan perannya"), onSelect: () => openForm(event) },
              { icon: CalendarX2, label: t("Batalkan event"), tone: "bahaya", onSelect: () => setOpen("batal") },
            ]}
          />
          <Sheet open={open === "ubah"} onClose={close} isForm title={t("Ubah event")} subtitle={event.name}>
            {draft && <EventForm eventId={id} today={data.today} initial={draft} otherMain={data.otherMain} onSaved={({ replan }) => showChange(replan ? replanned : t("Tersimpan."))} />}
          </Sheet>
          <ConfirmDialog open={open === "batal"} onClose={close} onConfirm={cancel} title={t("Batalkan {name}?", { name: event.name })} confirmLabel={t("Ya, batalkan")} pendingLabel={t("Membatalkan…")} cancelLabel={t("Tidak jadi")} variant="bahaya">
            <p>{t("Event ini dihapus dari daftarmu dan programmu kembali seperti biasa. Pendaftaranmu ke penyelenggara tidak ikut batal.")}</p>
          </ConfirmDialog>
        </>
      )}
    </>
  );
}
