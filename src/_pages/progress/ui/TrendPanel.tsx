"use client";

import { ChartSpline } from "lucide-react";
import { formatShortDate, type TrendPoint } from "@/entities/training-day";
import { Disclosure, EmptyState, InfoTip, Panel, VALUE_CLASS, UNIT_CLASS } from "@/shared/ui";
import { CHART, type TrendValue, trendLine } from "../lib/trend-line";
import { useT } from "@/shared/i18n";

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
  const t = useT();
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || points.length < 2) return null;
  const [from, to] = [Math.round(first.value), Math.round(last.value)];
  const direction: Direction = to === from ? "tetap" : to > from ? "naik" : "turun";
  return (
    <>
      <InfoTip label={label} term={term} heading="h3">{text}</InfoTip>
      <p className={`mt-0.5 ${VALUE_CLASS}`}>{to}{unit} <span className={UNIT_CLASS}>{direction === "tetap" ? t("tetap") : direction === "naik" ? t("naik dari {from}", { from: `${from}${unit}` }) : t("turun dari {from}", { from: `${from}${unit}` })}</span></p>
      <p className="mt-1 text-base">{meanings[direction]}</p>
      <Chart points={points} />
      <div className="mt-2 flex justify-between text-sm text-muted"><span>{formatShortDate(t, first.date)}</span><span>{formatShortDate(t, last.date)}</span></div>
    </>
  );
}

/** Tren ringkas (FR-DSB-02); grafik lengkap ada di intervals.icu. Angka, arah, dan artinya tertulis; garis hanya pelengkap. */
export function TrendPanel({ trend }: { trend: TrendPoint[] }) {
  const t = useT();
  // Tanpa Kesegaran di hari terakhir (CTL 0, AC-DAT-03) angka lama tidak ditampilkan seolah nilai sekarang.
  const freshness = trend.at(-1)?.formPct == null ? [] : trend.flatMap(({ date, formPct }) => (formPct === null ? [] : [{ date, value: formPct }]));
  return (
    <Panel title={t("Tren 6 minggu")}>
      {trend.length < 2 ? <EmptyState icon={ChartSpline} title={t("Trenmu belum terbentuk")}>{t("Muncul setelah beberapa hari data masuk dari intervals.icu.")}</EmptyState> : (
        <>
          <Trend
            label={t("Kebugaran")} term="CTL" text={t("Rata-rata beban latihan sekitar enam minggu. Naik pelan berarti badanmu makin siap.")}
            meanings={{ naik: t("Badanmu makin terbiasa berlatih."), turun: t("Latihanmu belakangan lebih ringan dari sebelumnya."), tetap: t("Latihanmu seimbang dengan sebelumnya.") }}
            points={trend.map(({ date, ctl }) => ({ date, value: ctl }))}
          />
          {freshness.length > 1 && <Disclosure label={t("Tren Kesegaran")}><Trend
            label={t("Kesegaran")} term={t("Form (TSB)")} text={t("Selisih kebugaran dan kelelahan, dalam persen kebugaran.")} unit="%"
            meanings={{ naik: t("Kelelahanmu berkurang."), turun: t("Kelelahanmu bertambah."), tetap: t("Kelelahanmu tidak banyak berubah.") }}
            points={freshness}
          /></Disclosure>}
        </>
      )}
    </Panel>
  );
}
