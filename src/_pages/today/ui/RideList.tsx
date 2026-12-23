import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { AssessmentBadge } from "@/entities/assessment";
import { formatShortDate, type Ride } from "@/entities/training-day";
import { insightPath } from "@/shared/config";
import { Panel } from "@/shared/ui";

const describe = ({ minutes, km, load }: Ride) =>
  [`${minutes} menit`, km !== null && `${km.toLocaleString("id-ID")} km`, load === null ? "beban belum ada" : `beban ${Math.round(load)}`].filter(Boolean).join(" · ");

/** Ride terakhir; tiap baris membuka insight-nya (FR-DSB-02). */
export function RideList({ rides }: { rides: Ride[] }) {
  return (
    <Panel title="Ride terakhir">
      {rides.length === 0 ? <p className="text-lg text-muted">Belum ada ride yang tercatat.</p> : (
        <ul className="-mx-4 -mb-3 border-t border-rule">
          {rides.map((ride) => (
            <li key={ride.id} className="border-rule not-first:border-t">
              <Link href={insightPath(ride.id)} className="group flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-ground focus-visible:-outline-offset-4">
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span>
                    <span className="block font-data text-xl font-semibold group-hover:underline">{formatShortDate(ride.date)}</span>
                    <span className="block text-base text-muted">{describe(ride)}</span>
                  </span>
                  {ride.label && <AssessmentBadge label={ride.label} />}
                </span>
                <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
