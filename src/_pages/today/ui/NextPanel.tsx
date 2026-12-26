"use client";

import { Bike, Flag } from "lucide-react";
import { countdown, formatEventDate } from "@/entities/event";
import { describeSession, formatLongDate, type Today } from "@/entities/training-day";
import { eventPath, sessionPath } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { ListGroup, ListRow } from "@/shared/ui";
import { nextSession } from "../lib/next-session";

/** Sesi berikutnya dan event terdekat; daftar lengkapnya di tab Program. */
export function NextPanel({ today: { date, week, event } }: { today: Today }) {
  const t = useT();
  const next = week && nextSession(week.sessions, date);
  const upcoming = event && event.daysUntil > 0 ? event : null;
  if (!next && !upcoming) return null;
  return (
    <ListGroup title={t("Berikutnya")}>
      {next && <ListRow icon={Bike} href={sessionPath(next.id)} label={describeSession(t, next)} detail={formatLongDate(t, next.date)} />}
      {upcoming && <ListRow icon={Flag} href={eventPath(upcoming.id)} label={upcoming.name} detail={`${formatEventDate(t, upcoming.date)}, ${countdown(t, upcoming.daysUntil).toLowerCase()}`} />}
    </ListGroup>
  );
}
