import { formatShortDate, type TrendPoint } from "@/entities/training-day";
import { InfoTip, Panel } from "@/shared/ui";
import { CHART, type TrendValue, trendLine } from "../lib/trend-line";

type Direction = "naik" | "turun" | "tetap";
type TrendProps = { label: string; term: string; text: string; unit?: string; /** Arti arahnya, tanpa menenangkan atau menakuti. */ meanings: Record<Direction, string>; points: TrendValue[] };

function Chart({ points }: { points: TrendValue[] }) {
  const line = trendLine(points);
  const lastY = line.at(-1)?.[1] ?? 0;
  const path = line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <div aria-hidden className="relative mt-4 mr-2 h-24">
      <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} preserveAspectRatio="none" className="draw-in size-full overflow-visible text-mark">
        <polygon points={`0,${CHART.height} ${path} ${CHART.width},${CHART.height}`} fill="currentColor" fillOpacity={0.14} />
        <polyline points={path} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="fade-in absolute right-0 size-3.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-mark ring-3 ring-ground" style={{ top: `${(lastY / CHART.height) * 100}%` }} />
    </div>
  );
}

function Trend({ label, term, text, unit = "", meanings, points }: TrendProps) {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || points.length < 2) return null;
  const [from, to] = [Math.round(first.value), Math.round(last.value)];
  const direction: Direction = to === from ? "tetap" : to > from ? "naik" : "turun";
  return (
    <Panel>
      <InfoTip label={label} term={term} heading="h3">{text}</InfoTip>
      <p className="mt-1 type-value">{to}{unit} <span className="text-lg text-muted">{direction === "tetap" ? "tetap" : `${direction} dari ${from}${unit}`}</span></p>
      <p className="mt-1 text-base">{meanings[direction]}</p>
      <Chart points={points} />
      <div className="mt-2 flex justify-between text-sm text-muted"><span>{formatShortDate(first.date)}</span><span>{formatShortDate(last.date)}</span></div>
    </Panel>
  );
}

/** Tren ringkas (FR-DSB-02); grafik lengkap ada di intervals.icu. Angka, arah, dan artinya tertulis; garis hanya pelengkap. */
export function TrendPanel({ trend }: { trend: TrendPoint[] }) {
  // Tanpa Kesegaran di hari terakhir (CTL 0, AC-DAT-03) angka lama tidak ditampilkan seolah nilai sekarang.
  const freshness = trend.at(-1)?.formPct == null ? [] : trend.flatMap(({ date, formPct }) => (formPct === null ? [] : [{ date, value: formPct }]));
  return (
    <section aria-labelledby="judul-tren">
      <h2 id="judul-tren" className="mb-3 type-heading">Tren 6 minggu</h2>
      {trend.length < 2 ? <p className="text-lg text-muted">Belum ada data. Tren muncul setelah beberapa hari data masuk dari intervals.icu.</p> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:gap-x-8">
          <Trend
            label="Kebugaran" term="CTL" text="Rata-rata beban latihan sekitar enam minggu. Naik pelan berarti badanmu makin siap."
            meanings={{ naik: "Badanmu makin terbiasa berlatih.", turun: "Latihanmu belakangan lebih ringan dari sebelumnya.", tetap: "Latihanmu seimbang dengan sebelumnya." }}
            points={trend.map(({ date, ctl }) => ({ date, value: ctl }))}
          />
          <Trend
            label="Kesegaran" term="Form (TSB)" text="Selisih kebugaran dan kelelahan, dalam persen kebugaran." unit="%"
            meanings={{ naik: "Kelelahanmu berkurang.", turun: "Kelelahanmu bertambah.", tetap: "Kelelahanmu tidak banyak berubah." }}
            points={freshness}
          />
        </div>
      )}
    </section>
  );
}
