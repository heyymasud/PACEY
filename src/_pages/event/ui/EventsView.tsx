"use client";

import { Flag, Trophy } from "lucide-react";
import { countdown, describeCourse, type EventSummary, formatEventDate } from "@/entities/event";
import { eventPath, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { useLoad } from "@/shared/lib";
import { ButtonLink, EmptyState, ListGroup, ListRow, ListSkeleton, LoadError, Panel } from "@/shared/ui";
import { fetchEvents } from "../api/event-api";

function EventList({ title, events }: { title: string; events: EventSummary[] }) {
  const t = useT();
  return (
    <ListGroup title={title}>
      {events.map((event) => (
        <ListRow
          key={event.id} href={eventPath(event.id)} icon={event.isMain ? Trophy : Flag} label={event.name}
          detail={`${formatEventDate(t, event.date)}${event.daysUntil >= 0 ? `, ${countdown(t, event.daysUntil).toLowerCase()}` : ""}. ${describeCourse(t, event)}. ${event.isMain ? t("Event utama") : t("Event latihan")}`}
        />
      ))}
    </ListGroup>
  );
}

/** Daftar event (FR-EVT-01, UF-12). */
export function EventsView() {
  const t = useT();
  const { data, error, retry } = useLoad(fetchEvents);
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <ListSkeleton rows={3} />;
  const upcoming = data.events.filter(({ daysUntil }) => daysUntil >= 0);
  const past = data.events.filter(({ daysUntil }) => daysUntil < 0).toReversed();
  const add = <ButtonLink variant="utama" href={ROUTES.newEvent}>{t("Tambah event")}</ButtonLink>;
  return (
    <div className="flex flex-col gap-8">
      {upcoming.length === 0
        ? <Panel><EmptyState icon={Flag} title={t("Belum ada event")} action={add}>{t("Catat gran fondo, fun ride, atau lomba yang kamu ikuti, dan programmu ikut menyiapkannya.")}</EmptyState></Panel>
        : <><EventList title={t("Yang akan datang")} events={upcoming} />{add}</>}
      {past.length > 0 && <EventList title={t("Event yang sudah lewat")} events={past} />}
    </div>
  );
}
