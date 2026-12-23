import type { Week } from "@/entities/training-day";
import { InfoTip, Panel } from "@/shared/ui";

/** Beban minggu ini: terjalani dibanding rencana (FR-DSB-02). */
export function LoadPanel({ load: { done, planned, unratedRides } }: { load: Week["load"] }) {
  const share = planned > 0 ? Math.min(100, (done / planned) * 100) : 0;
  return (
    <Panel>
      <InfoTip label="Beban minggu ini" term="Training load">Gabungan lama dan beratnya ride menurut detak jantung. Angka rencana adalah perkiraan.</InfoTip>
      <p className="mt-1 font-data text-4xl font-semibold">{done}<span className="ml-2 text-lg text-muted">dari {planned} rencana</span></p>
      {unratedRides > 0 && <p className="text-base text-muted">{unratedRides} ride belum punya angka beban.</p>}
      <div aria-hidden className="mt-2 h-3 border border-ink"><div className="h-full bg-ink" style={{ width: `${share}%` }} /></div>
    </Panel>
  );
}
