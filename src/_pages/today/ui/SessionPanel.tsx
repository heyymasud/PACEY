import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { formatRideWindow, HrTarget, type Session, SESSION_LABELS, SessionDial, SessionEffort, type Today } from "@/entities/training-day";
import { WeatherVerdict } from "@/entities/weather";
import { insightPath, sessionPath } from "@/shared/config";
import { Badge, ButtonLink } from "@/shared/ui";

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface p-5">
      <h2 className="type-value">{title}</h2>
      <p className="mt-2 max-w-prose text-lg">{children}</p>
    </section>
  );
}

type SessionDetailProps = { session: Session; today: Today; /** Belum ada tombol utama lain di layar. */ isPrimary: boolean };

function RideDetail({ session, today: { date, weather, hrEstimated, rides }, isPrimary }: SessionDetailProps) {
  const isDone = session.status === "selesai";
  /** Beberapa ride sehari: yang terlama paling mungkin sesinya. */
  const ride = isDone ? rides.filter((candidate) => candidate.date === date).sort((a, b) => b.minutes - a.minutes)[0] : undefined;
  const level = !isDone && weather.available ? weather.level : null;
  const isWarning = level === "hati_hati" || level === "tunda";
  const verdict = level && <WeatherVerdict weather={weather} />;
  return (
    <>
      {isWarning && verdict}
      <SessionEffort session={session} hrEstimated={hrEstimated} hasFeel />
      {!isWarning && verdict}
      {/* Cuaca yang melarang berangkat tidak boleh kalah dari ajakan ride. */}
      <ButtonLink href={ride ? insightPath(ride.id) : sessionPath(session.id)} variant={isPrimary && level !== "tunda" ? "utama" : "biasa"}>{ride ? "Lihat hasil ride" : "Lihat rencana ride"}</ButtonLink>
      <p className="max-w-prose text-lg">{session.explanation}</p>
      <HrTarget session={session} hrEstimated={hrEstimated} />
    </>
  );
}

function SessionDetail({ session, today, isPrimary }: SessionDetailProps) {
  const hasRide = session.durationMin > 0;
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="type-hero wrap-anywhere"><span className="sr-only">Sesi hari ini: </span>{SESSION_LABELS[session.kind]}</h2>
        {session.status === "selesai" ? <Badge icon={Check}>Selesai</Badge> : hasRide && <span className="text-lg font-bold">{formatRideWindow(today.weather.rideTime, session.durationMin)}</span>}
      </div>
      {hasRide ? <RideDetail session={session} today={today} isPrimary={isPrimary} /> : (
        <>
          <SessionDial session={session} />
          <p className="text-center text-lg text-balance">{session.explanation}</p>
        </>
      )}
    </section>
  );
}

/** Bagian terbesar: jawaban "hari ini ngapain?" (FR-DSB-01). */
export function SessionPanel({ today, session, isPrimary }: { today: Today; session: Session | undefined; isPrimary: boolean }) {
  if (session) return <SessionDetail session={session} today={today} isPrimary={isPrimary} />;
  if (today.pause) return <Message title="Program dijeda">Tidak ada sesi sampai kamu melanjutkan.</Message>;
  if (!today.week) return <Message title="Programmu sedang disusun">Buka lagi beberapa menit lagi.</Message>;
  const hasNext = today.week.sessions.some(({ date }) => date > today.date);
  return <Message title="Tidak ada sesi">{hasNext ? "Sesi berikutnya ada di daftar minggu ini." : "Program minggu depan disusun Minggu malam."}</Message>;
}
