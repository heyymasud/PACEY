import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { AssessmentBadge } from "@/entities/assessment";
import { formatShortDate, HrChart, type Ride, SESSION_LABELS } from "@/entities/training-day";
import { insightPath } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import { DataField, Disclosure, Panel } from "@/shared/ui";

const formatKm = (km: number) => km.toLocaleString("id-ID");
const describe = ({ minutes, km, load }: Ride) =>
  [`${minutes} menit`, km !== null && `${formatKm(km)} km`, load === null ? "beban belum ada" : `beban ${Math.round(load)}`].filter(Boolean).join(" · ");

function LatestRide({ ride }: { ride: Ride }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div><h3 className="text-lg font-semibold">{ride.kind ? SESSION_LABELS[ride.kind] : "Ride bebas"}</h3><p className="text-base text-muted">{formatShortDate(ride.date)}, {formatTime(ride.startTime)}</p></div>
        {ride.label && <AssessmentBadge label={ride.label} />}
      </div>
      {ride.hr && <div className="mt-3"><HrChart hr={ride.hr} /></div>}
      <div className="mt-3 grid grid-cols-2 justify-between gap-x-2 gap-y-4 min-[21rem]:grid-cols-[repeat(3,auto)]">
        <DataField label="Jarak" value={ride.km === null ? null : formatKm(ride.km)} unit="km" />
        <DataField label="Waktu" value={ride.minutes} unit="menit" />
        <DataField label="Kecepatan" value={ride.kmh === null ? null : formatKm(ride.kmh)} unit="km/jam" />
      </div>
      <Link href={insightPath(ride.id)} className="group mt-3 flex min-h-11 items-center justify-between gap-3 text-lg font-bold text-mark hover:underline">Lihat ulasan coach<ChevronRight aria-hidden size={22} className="shrink-0" /></Link>
    </>
  );
}

/** Ride terakhir ditonjolkan, sisanya baris ringkas di dalam lipatan; semua membuka insight-nya (FR-DSB-02). */
export function RideList({ rides }: { rides: Ride[] }) {
  const [latest, ...older] = rides;
  return (
    <Panel title="Ride terakhir">
      {latest ? <LatestRide ride={latest} /> : <p className="text-lg text-muted">Belum ada ride yang tercatat.</p>}
      {older.length > 0 && (
        <Disclosure label={`${older.length} ride sebelumnya`}><ul className="-mx-5 -mb-4 border-t border-rule">
          {older.map((ride) => (
            <li key={ride.id} className="border-rule not-first:border-t">
              <Link href={insightPath(ride.id)} className="group flex min-h-14 items-center gap-3 rounded-control px-5 py-2.5 focus-visible:-outline-offset-4">
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span>
                    <span className="block text-lg leading-tight font-bold group-hover:underline">{formatShortDate(ride.date)}</span>
                    <span className="block text-base text-muted">{describe(ride)}</span>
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
