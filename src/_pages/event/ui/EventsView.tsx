"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { countdown, describeCourse, type EventSummary, formatEventDate } from "@/entities/event";
import { eventPath, savedEventPath } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { useLoad } from "@/shared/lib";
import { Button, Disclosure, LoadError, Panel } from "@/shared/ui";
import { fetchEvents } from "../api/event-api";
import { EventForm } from "./EventForm";

function EventRow({ event }: { event: EventSummary }) {
  const t = useT();
  const { id, name, date, daysUntil, isMain } = event;
  return (
    <li className="border-rule not-first:border-t">
      <Link href={eventPath(id)} className="group -mx-5 flex items-center justify-between gap-4 px-5 py-4 focus-visible:-outline-offset-4">
        <span className="min-w-0 wrap-anywhere">
          <span className="block text-lg leading-tight font-bold group-hover:underline">{name}</span>
          <span className="mt-1 block text-base">{daysUntil >= 0 ? `${formatEventDate(t, date)}, ${countdown(t, daysUntil).toLowerCase()}` : formatEventDate(t, date)}</span>
          <span className="block text-base text-muted">{describeCourse(t, event)}. {isMain ? t("Event utama") : t("Event latihan")}</span>
        </span>
        <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
      </Link>
    </li>
  );
}

/** Daftar event dan formulir tambah (FR-EVT-01, UF-12). */
export function EventsView() {
  const t = useT();
  const router = useRouter();
  const { data, error, retry } = useLoad(fetchEvents);
  const [isAdding, setAdding] = useState(false);
  if (!data) return <div className="mt-6">{error ? <LoadError message={error.message} onRetry={retry} /> : <div role="status" aria-label={t("Memuat")} className="h-64 surface" />}</div>;
  const upcoming = data.events.filter(({ daysUntil }) => daysUntil >= 0);
  const past = data.events.filter(({ daysUntil }) => daysUntil < 0).toReversed();
  const main = upcoming.find(({ isMain }) => isMain);
  const isFormOpen = isAdding || upcoming.length === 0;
  return (
    <div className="mt-6 flex flex-col gap-6">
      {upcoming.length === 0 ? <p className="max-w-prose text-lg">{t("Belum ada event. Catat gran fondo, fun ride, atau lomba yang kamu ikuti, dan programmu ikut menyiapkannya.")}</p>
        : <Panel title={t("Yang akan datang")}><ul className="-my-2">{upcoming.map((event) => <EventRow key={event.id} event={event} />)}</ul></Panel>}
      {!isFormOpen && <Button variant="utama" onClick={() => setAdding(true)}>{t("Tambah event")}</Button>}
      {isFormOpen && (
        <Panel title={t("Tambah event")}>
          <EventForm eventId={null} today={data.today} initial={null} otherMain={main?.name ?? null} takesFocus={isAdding}
            onSaved={async ({ id, replan }) => router.push(savedEventPath(id, replan))} onCancel={isAdding ? () => setAdding(false) : undefined} />
        </Panel>
      )}
      {past.length > 0 && <section aria-label={t("Event yang sudah lewat")} className="surface px-5 pb-4 [&>details]:mt-0 [&>details]:border-t-0"><Disclosure label={t("Event yang sudah lewat")}><ul className="-my-2">{past.map((event) => <EventRow key={event.id} event={event} />)}</ul></Disclosure></section>}
    </div>
  );
}
