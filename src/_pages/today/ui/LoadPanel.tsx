import { describeSession, formatLongDate, type Week, WeekPlan } from "@/entities/training-day";
import { Disclosure, InfoTip, Panel } from "@/shared/ui";
import { nextSession } from "../lib/next-session";

type LoadPanelProps = { week: Week; today: string; summary: string; /** Tujuan strip minggu. */ planId: string };

/** Kemajuan minggu ini dan sesi berikutnya; beban (FR-DSB-02) dan daftar harinya di dalam lipatan. */
export function LoadPanel({ week, today, summary, planId }: LoadPanelProps) {
  const { done, planned, unratedRides } = week.load;
  const share = planned > 0 ? Math.min(100, (done / planned) * 100) : 0;
  const next = nextSession(week.sessions, today);
  return (
    <Panel title="Minggu ini">
      <p className="type-value">{summary}</p>
      <div aria-hidden className="well mt-3 h-5 rounded-full p-0.5">{share > 0 && <div className="h-full draw-in min-w-4 rounded-full accent-fill" style={{ width: `${share}%` }} />}</div>
      {next && <p className="mt-3 text-lg">Berikutnya: <strong className="font-semibold">{describeSession(next)}</strong>, {formatLongDate(next.date)}.</p>}
      <Disclosure id={planId} label="Lihat rencana minggu ini">
        <InfoTip label="Beban" term="Training load">Gabungan lama dan beratnya ride menurut detak jantung. Angka rencana adalah perkiraan.</InfoTip>
        <p className="text-lg"><strong className="font-semibold">{done}</strong> dari {planned} rencana</p>
        {unratedRides > 0 && <p className="mt-1 text-base text-muted">{unratedRides} ride belum punya angka beban.</p>}
        <div className="mt-4"><WeekPlan week={week} today={today} linked /></div>
      </Disclosure>
    </Panel>
  );
}
