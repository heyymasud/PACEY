import { ExternalLink } from "lucide-react";
import { formatShortDate, type Ride } from "@/entities/training-day";
import { intervalsActivityUrl } from "@/shared/config";
import { Panel } from "@/shared/ui";

const describe = ({ minutes, km, load }: Ride) =>
  [`${minutes} menit`, km !== null && `${km.toLocaleString("id-ID")} km`, load === null ? "beban belum ada" : `beban ${Math.round(load)}`].filter(Boolean).join(" · ");

/** Ride terakhir; tiap baris membuka intervals.icu (FR-DSB-02, FR-DSB-04). */
export function RideList({ rides }: { rides: Ride[] }) {
  return (
    <Panel title="Ride terakhir">
      {rides.length === 0 ? <p className="text-lg text-muted">Belum ada ride yang tercatat.</p> : (
        <ul className="-mx-4 -mb-3 border-t border-rule">
          {rides.map((ride) => (
            <li key={ride.intervalsId} className="border-rule not-first:border-t">
              <a href={intervalsActivityUrl(ride.intervalsId)} target="_blank" rel="noreferrer" className="group flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-ground focus-visible:-outline-offset-4">
                <span className="min-w-0 flex-1">
                  <span className="block font-data text-xl font-semibold group-hover:underline">{formatShortDate(ride.date)}</span>
                  <span className="block text-base text-muted">{describe(ride)}</span>
                </span>
                <ExternalLink role="img" aria-label="Buka di intervals.icu" size={20} className="shrink-0 text-muted" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
