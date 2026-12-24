import { describeSession, formatLongDate, type Session, type Week } from "@/entities/training-day";
import { InfoTip, Panel } from "@/shared/ui";

type LoadPanelProps = { load: Week["load"]; summary: string; next: Session | null };

/** Kemajuan minggu ini: sesi, beban terjalani dibanding rencana (FR-DSB-02), dan sesi berikutnya. */
export function LoadPanel({ load: { done, planned, unratedRides }, summary, next }: LoadPanelProps) {
  const share = planned > 0 ? Math.min(100, (done / planned) * 100) : 0;
  return (
    <Panel title="Minggu ini">
      <p className="type-value">{summary}</p>
      <div aria-hidden className="well mt-3 mb-3 h-5 rounded-full p-0.5">{share > 0 && <div className="h-full draw-in min-w-4 rounded-full accent-fill" style={{ width: `${share}%` }} />}</div>
      <InfoTip label="Beban" term="Training load">Gabungan lama dan beratnya ride menurut detak jantung. Angka rencana adalah perkiraan.</InfoTip>
      <p className="text-lg"><strong className="font-semibold">{done}</strong> dari {planned} rencana</p>
      {unratedRides > 0 && <p className="mt-1 text-base text-muted">{unratedRides} ride belum punya angka beban.</p>}
      {next && <p className="mt-2 text-lg">Berikutnya: <strong className="font-semibold">{describeSession(next)}</strong>, {formatLongDate(next.date)}.</p>}
    </Panel>
  );
}
