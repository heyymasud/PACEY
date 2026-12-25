"use client";

import type { ReactNode } from "react";
import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatRideWindow, type Session, SESSION_LABELS, SessionDial, SessionEffort, type Today } from "@/entities/training-day";
import { WeatherVerdict } from "@/entities/weather";
import { eventPath, insightPath, sessionPath } from "@/shared/config";
import { Badge, ButtonLink } from "@/shared/ui";
import { AfterRide, type AfterRideActions } from "./AfterRide";
import { useT } from "@/shared/i18n";

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface p-5">
      <h2 className="type-value">{title}</h2>
      <p className="mt-2 max-w-prose text-lg">{children}</p>
    </section>
  );
}

type SessionDetailProps = { session: Session; today: Today; /** Belum ada tombol utama lain di layar. */ isPrimary: boolean; /** Peringatan cuacanya sudah tampil di kartu usulan. */ hasWarningCard: boolean; afterRide: AfterRideActions };

/** Di layar pendek, tombolnya naik ke atas cakram supaya tidak tertutup navigasi; peringatan cuaca butuh ruang lebih. */
const BUTTON_FIRST = {
  biasa: "max-lg:[@media(max-height:45rem)]:flex-col-reverse",
  peringatan: "max-lg:[@media(max-height:50.5rem)]:flex-col-reverse",
} as const;

function RideDetail({ session, today: { date, weather, hrEstimated, rides }, isPrimary, hasWarningCard }: Omit<SessionDetailProps, "afterRide">) {
  const t = useT();
  const isDone = session.status === "selesai";
  /** Beberapa ride sehari: yang terlama paling mungkin sesinya. */
  const ride = isDone ? rides.filter((candidate) => candidate.date === date).sort((a, b) => b.minutes - a.minutes)[0] : undefined;
  const level = !isDone && weather.available ? weather.level : null;
  const isWarning = level === "hati_hati" || level === "tunda";
  const verdict = level && <WeatherVerdict weather={weather} />;
  return (
    <>
      {isWarning && !hasWarningCard && verdict}
      <div className={`flex flex-col gap-3 ${BUTTON_FIRST[isWarning ? "peringatan" : "biasa"]}`}>
        {/* Saat ada peringatan, ruangnya untuk tombol; rasanya tetap ada di halaman Sesi. */}
        <div className="flex flex-col gap-3"><SessionEffort session={session} hrEstimated={hrEstimated} hasFeel={!isWarning} /></div>
        {/* Cuaca yang melarang berangkat tidak boleh kalah dari ajakan ride. */}
        <ButtonLink href={ride ? insightPath(ride.id) : sessionPath(session.id)} variant={isPrimary && level !== "tunda" ? "utama" : "biasa"}>{ride ? t("Lihat hasil ride") : t("Lihat rencana ride")}</ButtonLink>
      </div>
      {!isWarning && verdict}
      <p className="max-w-prose text-lg">{session.explanation}</p>
    </>
  );
}

function SessionDetail({ session, today, afterRide, ...rest }: SessionDetailProps) {
  const t = useT();
  const hasRide = session.durationMin > 0;
  /** Tanpa koneksi dan tanpa hari kosong, tidak ada yang bisa ditawarkan. */
  const offer = today.connection === "terhubung" || today.afterRide?.moveTo ? today.afterRide : null;
  const isOver = offer !== null;
  return (
    <section className="flex flex-col gap-3">
      <div className="relative flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="type-hero wrap-anywhere"><span className="sr-only">{t("Sesi hari ini:")}{" "}</span>{isOver ? <Link href={sessionPath(session.id)} className="inline-flex min-h-11 items-center gap-1 hover:underline">{t(SESSION_LABELS[session.kind])}<ChevronRight aria-hidden size={28} className="shrink-0" /></Link> : t(SESSION_LABELS[session.kind])}</h2>
        {session.status === "selesai" ? <Badge icon={Check}>{t("Selesai")}</Badge> : hasRide && <span className="text-lg font-bold">{formatRideWindow(t, today.weather.rideTime, session.durationMin)}</span>}
      </div>
      {offer && <AfterRide session={session} today={today} moveTo={offer.moveTo} isPrimary={rest.isPrimary} {...afterRide} />}
      {!isOver && (hasRide ? <RideDetail session={session} today={today} {...rest} /> : (
        <>
          <SessionDial session={session} />
          <p className="text-center text-lg text-balance">{session.explanation}</p>
        </>
      ))}
    </section>
  );
}

function EventDay({ event: { id, name }, isPrimary }: { event: NonNullable<Today["event"]>; isPrimary: boolean }) {
  const t = useT();
  return (
    <section className="flex flex-col gap-3">
      <h2 className="type-hero wrap-anywhere"><span className="sr-only">{t("Event hari ini:")}{" "}</span>{name}</h2>
      <p className="max-w-prose text-lg">{t("Mulai pelan, makan dan minum sesuai rencana, dan nikmati harinya.")}</p>
      <ButtonLink href={eventPath(id)} variant={isPrimary ? "utama" : "biasa"}>{t("Lihat rencana hari H")}</ButtonLink>
    </section>
  );
}

/** Bagian terbesar: jawaban "hari ini ngapain?" (FR-DSB-01). */
export function SessionPanel({ today, session, ...rest }: Omit<SessionDetailProps, "session"> & { session: Session | undefined }) {
  const t = useT();
  if (session) return <SessionDetail session={session} today={today} {...rest} />;
  if (today.event?.daysUntil === 0) return <EventDay event={today.event} isPrimary={rest.isPrimary} />;
  if (today.pause) return null; // sudah dijelaskan banner jeda
  if (!today.week) return <Message title={t("Programmu sedang disusun")}>{t("Buka lagi beberapa menit lagi.")}</Message>;
  const hasNext = today.week.sessions.some(({ date }) => date > today.date);
  return <Message title={t("Tidak ada sesi")}>{hasNext ? t("Sesi berikutnya ada di daftar minggu ini.") : t("Program minggu depan disusun Minggu malam.")}</Message>;
}
