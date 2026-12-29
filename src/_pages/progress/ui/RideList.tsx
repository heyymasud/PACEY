"use client";

import { Bike, ChevronRight } from "lucide-react";
import Link from "next/link";
import { AssessmentBadge } from "@/entities/assessment";
import { formatShortDate, HrChart, type Ride, SESSION_LABELS } from "@/entities/training-day";
import { insightPath } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import { DataField, Disclosure, EmptyState, Panel } from "@/shared/ui";
import { type T, useT } from "@/shared/i18n";

const formatKm = (t: T, km: number) => km.toLocaleString(t.locale);
const describe = (t: T, { minutes, km, load }: Ride) =>
  [t("{minutes} menit", { minutes }), km !== null && t("{km} km", { km: formatKm(t, km) }), load === null ? t("beban belum ada") : t("beban {load}", { load: Math.round(load) })].filter(Boolean).join(" · ");

function LatestRide({ ride }: { ride: Ride }) {
  const t = useT();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div><h3 className="text-lg font-semibold">{ride.kind ? t(SESSION_LABELS[ride.kind]) : t("Ride bebas")}</h3><p className="text-sm text-muted">{formatShortDate(t, ride.date)}, {formatTime(t, ride.startTime)}</p></div>
        {ride.label && <AssessmentBadge label={ride.label} />}
      </div>
      {ride.hr && <div className="mt-3"><HrChart hr={ride.hr} />{ride.hrNote && <p className="mt-2 text-base text-muted">{ride.hrNote}</p>}</div>}
      <div className="mt-3 grid grid-cols-2 justify-between gap-x-2 gap-y-4 min-[21rem]:grid-cols-[repeat(3,auto)]">
        <DataField label={t("Jarak")} value={ride.km === null ? null : formatKm(t, ride.km)} unit={t("km")} />
        <DataField label={t("Waktu")} value={ride.minutes} unit={t("menit")} />
        <DataField label={t("Kecepatan")} value={ride.kmh === null ? null : formatKm(t, ride.kmh)} unit={t("km/jam")} />
      </div>
      <Link href={insightPath(ride.id)} className="group mt-3 flex min-h-11 items-center justify-between gap-3 text-lg font-bold text-mark hover:underline">{t("Lihat ulasan coach")}<ChevronRight aria-hidden size={22} className="shrink-0" /></Link>
    </>
  );
}

/** Ride terakhir ditonjolkan, sisanya baris ringkas di dalam lipatan; semua membuka insight-nya (FR-DSB-02). */
export function RideList({ rides }: { rides: Ride[] }) {
  const t = useT();
  const [latest, ...older] = rides;
  return (
    <Panel title={t("Ride terakhir")}>
      {latest ? <LatestRide ride={latest} /> : <EmptyState icon={Bike} title={t("Belum ada ride yang tercatat")}>{t("Ride pertamamu muncul di sini, lengkap dengan ulasan coach.")}</EmptyState>}
      {older.length > 0 && (
        <Disclosure label={t("{length} ride sebelumnya", { length: older.length })}><ul className="-mx-5 -mb-4 border-t border-rule">
          {older.map((ride) => (
            <li key={ride.id} className="border-rule not-first:border-t">
              <Link href={insightPath(ride.id)} className="group flex min-h-14 items-center gap-3 rounded-control px-5 py-2.5 focus-visible:-outline-offset-4">
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span>
                    <span className="block text-lg leading-tight font-bold group-hover:underline">{formatShortDate(t, ride.date)}</span>
                    <span className="block text-sm text-muted">{describe(t, ride)}</span>
                  </span>
                  {ride.label && <AssessmentBadge label={ride.label} />}
                </span>
                <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul></Disclosure>
      )}
    </Panel>
  );
}
