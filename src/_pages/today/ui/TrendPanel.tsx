import { formatShortDate, type TrendPoint } from "@/entities/training-day";
import { InfoTip, Panel } from "@/shared/ui";
import { CHART, trendLine } from "../lib/trend-line";

type Point = { date: string; value: number };
type TrendProps = { label: string; term: string; text: string; unit?: string; points: Point[] };

function Trend({ label, term, text, unit = "", points }: TrendProps) {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || points.length < 2) return null;
  const [from, to] = [Math.round(first.value), Math.round(last.value)];
  const direction = to === from ? "tetap" : to > from ? "naik" : "turun";
  return (
    <div>
      <InfoTip label={label} term={term}>{text}</InfoTip>
      <p className="mt-1 font-data text-4xl font-semibold">{to}{unit}<span className="ml-2 text-lg text-muted">{direction === "tetap" ? "tetap" : `${direction} dari ${from}${unit}`}</span></p>
      <svg aria-hidden viewBox={`0 0 ${CHART.width} ${CHART.height}`} preserveAspectRatio="none" className="mt-3 h-20 w-full overflow-visible">
        <polyline points={trendLine(points)} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-1 flex justify-between text-sm text-muted"><span>{formatShortDate(first.date)}</span><span>{formatShortDate(last.date)}</span></div>
    </div>
  );
}

/** Tren ringkas (FR-DSB-02); grafik lengkap ada di intervals.icu. Angka dan arahnya tertulis, garis hanya pelengkap. */
export function TrendPanel({ trend }: { trend: TrendPoint[] }) {
  // Tanpa Kesegaran di hari terakhir (CTL 0, AC-DAT-03) angka lama tidak ditampilkan seolah nilai sekarang.
  const freshness = trend.at(-1)?.formPct == null ? [] : trend.flatMap(({ date, formPct }) => (formPct === null ? [] : [{ date, value: formPct }]));
  return (
    <Panel title="Tren 6 minggu">
      {trend.length < 2 ? <p className="text-lg text-muted">Belum ada data. Tren muncul setelah beberapa hari data masuk dari intervals.icu.</p> : (
        <div className="grid gap-8 sm:grid-cols-2">
          <Trend label="Kebugaran" term="CTL" text="Rata-rata beban latihan sekitar enam minggu. Naik pelan berarti badanmu makin siap." points={trend.map(({ date, ctl }) => ({ date, value: ctl }))} />
          <Trend label="Kesegaran" term="Form (TSB)" text="Selisih kebugaran dan kelelahan, dalam persen kebugaran." unit="%" points={freshness} />
        </div>
      )}
    </Panel>
  );
}
