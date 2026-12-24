import { zoneFill } from "../config/zone-fills";
import { dialArcs } from "../lib/dial";
import type { Session } from "../model/types";

/** Sesi dalam gambar kecil: lebar = menit, batang tinggi = blok inti. Hiasan; nama dan durasinya harus tertulis di dekatnya. */
export function SessionBars({ session }: { session: Pick<Session, "durationMin" | "blocks" | "zoneTarget"> }) {
  return (
    <span aria-hidden className="flex h-9 w-19 shrink-0 items-end gap-0.5">
      {dialArcs(session).map(({ start, share, zone, isCore }) => <span key={start} style={{ flexGrow: share }} className={`basis-0 rounded-sm ${isCore ? "h-full" : "h-2/5"} ${zoneFill(zone)}`} />)}
    </span>
  );
}
