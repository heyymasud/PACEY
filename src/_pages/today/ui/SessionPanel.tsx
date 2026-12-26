"use client";

import type { ReactNode } from "react";
import { Check, ChevronRight, Clock, CloudSun, Gauge, HeartPulse, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { describeEffort, formatHrRange, formatRideWindow, type Session, SESSION_LABELS, SessionDial, type Today } from "@/entities/training-day";
import { describeVerdict, WeatherVerdict } from "@/entities/weather";
import { eventPath, insightPath, sessionPath } from "@/shared/config";
import { Badge, ButtonLink } from "@/shared/ui";
import { AfterRide, type AfterRideActions } from "./AfterRide";
import { useT } from "@/shared/i18n";

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface p-5">
      <h2 className="type-value">{title}</h2>
      <p className="mt-2 max-w-prose text-base">{children}</p>
    </section>
  );
}

type SessionDetailProps = { session: Session; today: Today; /** Belum ada tombol utama lain di layar. */ isPrimary: boolean; /** Peringatan cuacanya sudah tampil di kartu usulan. */ hasWarningCard: boolean; afterRide: AfterRideActions };

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return <li className="flex items-start gap-2.5"><Icon aria-hidden size={18} strokeWidth={2.2} className="mt-[.2lh] shrink-0 text-muted" /><span className="min-w-0">{children}</span></li>;
}

/** Jam, berat, detak, dan cuaca: yang perlu diketahui sebelum berangkat. */
function Facts({ session, today: { weather, hrEstimated } }: Pick<SessionDetailProps, "session" | "today">) {
  const t = useT();
  const isDone = session.status === "selesai";
  const verdict = isDone ? null : describeVerdict(t, weather);
  return (
    <ul className="mt-3 flex flex-col gap-1.5 text-base font-semibold">
      {!isDone && <Fact icon={Clock}>{formatRideWindow(t, weather.rideTime, session.durationMin)}</Fact>}
      <Fact icon={Gauge}>{describeEffort(t, session)}</Fact>
      {session.hrRange && <Fact icon={HeartPulse}>{t("{hrRange} bpm", { hrRange: formatHrRange(t, session.hrRange) })}{hrEstimated && <span className="block text-sm font-medium text-muted">{t("(perkiraan dari usia)")}</span>}</Fact>}
      {verdict && !verdict.isWarning && <Fact icon={CloudSun}>{verdict.title}{verdict.detail && <span className="block text-sm font-medium text-muted">{verdict.detail}</span>}</Fact>}
    </ul>
  );
}

function SessionDetail({ session, today, isPrimary, hasWarningCard, afterRide }: SessionDetailProps) {
  const t = useT();
  const { weather, date, rides } = today;
  const hasRide = session.durationMin > 0;
  const isDone = session.status === "selesai";
  const title = t(SESSION_LABELS[session.kind]);
  /** Tanpa koneksi dan tanpa hari kosong, tidak ada yang bisa ditawarkan. */
  const offer = today.connection === "terhubung" || today.afterRide?.moveTo ? today.afterRide : null;
  if (offer) {
    return (
      <section className="flex flex-col gap-3">
        <h2 className="type-hero wrap-anywhere"><span className="sr-only">{t("Sesi hari ini:")}{" "}</span><Link href={sessionPath(session.id)} className="inline-flex min-h-11 items-center gap-1 hover:underline">{title}<ChevronRight aria-hidden size={28} className="shrink-0" /></Link></h2>
        <AfterRide session={session} today={today} moveTo={offer.moveTo} isPrimary={isPrimary} {...afterRide} />
      </section>
    );
  }
  /** Beberapa ride sehari: yang terlama paling mungkin sesinya. */
  const ride = isDone ? rides.filter((candidate) => candidate.date === date).sort((a, b) => b.minutes - a.minutes)[0] : undefined;
  const level = hasRide && !isDone && weather.available ? weather.level : null;
  const isWarning = level === "hati_hati" || level === "tunda";
  return (
    <div className="flex flex-col gap-3">
      {isWarning && !hasWarningCard && <WeatherVerdict weather={weather} />}
      <section className="hero p-5">
        <h2 className="type-hero wrap-anywhere"><span className="sr-only">{t("Sesi hari ini:")}{" "}</span>{title}</h2>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-4">
          <div className="min-w-[min(100%,8.5rem)] flex-1 wrap-anywhere">
            {isDone && <p className="mt-2"><Badge icon={Check}>{t("Selesai")}</Badge></p>}
            {hasRide && <Facts session={session} today={today} />}
          </div>
          {/* Di bawah 352 px turun baris dan mendorong tombolnya; isinya sudah tertulis di sampingnya. */}
          <div className="max-[22rem]:hidden"><SessionDial session={session} isSmall /></div>
        </div>
        <p className="mt-4 max-w-prose text-base text-muted">{session.explanation}</p>
        {/* Cuaca yang melarang berangkat tidak boleh kalah dari ajakan ride. */}
        {hasRide && <div className="mt-5 *:w-full"><ButtonLink href={ride ? insightPath(ride.id) : sessionPath(session.id)} variant={isPrimary && level !== "tunda" ? "utama" : "biasa"}>{ride ? t("Lihat hasil ride") : t("Lihat rencana ride")}</ButtonLink></div>}
      </section>
    </div>
  );
}

function EventDay({ event: { id, name }, isPrimary }: { event: NonNullable<Today["event"]>; isPrimary: boolean }) {
  const t = useT();
  return (
    <section className="hero flex flex-col gap-3 p-5">
      <h2 className="type-hero wrap-anywhere"><span className="sr-only">{t("Event hari ini:")}{" "}</span>{name}</h2>
      <p className="max-w-prose text-base">{t("Mulai pelan, makan dan minum sesuai rencana, dan nikmati harinya.")}</p>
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
  return <Message title={t("Tidak ada sesi")}>{hasNext ? t("Sesi berikutnya ada di tab Program.") : t("Program minggu depan disusun Minggu malam.")}</Message>;
}
