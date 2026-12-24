import { ZONE_NAMES, zoneFill } from "@/entities/training-day";

/** Zona 5 hanya tampil bila tercapai. */
const ALWAYS_SHOWN = 4;

/** Menit per zona sebagai bagian dari seluruh ride. */
export function ZoneBars({ zoneMin, target }: { zoneMin: number[]; target: number | null }) {
  const total = Math.max(1, zoneMin.reduce((sum, minutes) => sum + minutes, 0));
  return (
    <section aria-labelledby="judul-zona">
      <h2 id="judul-zona" className="type-heading">Waktu di tiap zona</h2>
      <ul className="mt-3.5 flex flex-col gap-3.5">
        {zoneMin.map((minutes, i) => (i < ALWAYS_SHOWN || minutes > 0) && (
          <li key={i}>
            <span className="flex flex-wrap justify-between gap-x-3 text-base"><span><strong>Z{i + 1}</strong> {ZONE_NAMES[i]}{i + 1 === target && " (target)"}</span><strong>{minutes} menit</strong></span>
            <span aria-hidden className="well mt-1.5 block h-4.5 rounded-full p-0.5"><span className={`draw-in block h-full rounded-full forced-colors:bg-[CanvasText] ${minutes > 0 ? "min-w-3" : ""} ${zoneFill(i + 1)}`} style={{ width: `${(minutes / total) * 100}%` }} /></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
