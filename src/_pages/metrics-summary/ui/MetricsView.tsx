"use client";

import { type ReactNode } from "react";
import { formatLongDate } from "@/entities/training-day";
import { useLoad } from "@/shared/lib";
import { InfoTip, LABEL_CLASS, LoadError, Panel } from "@/shared/ui";
import { fetchMetrics, type Metrics } from "../api/fetch-metrics";

const formatNumber = (value: number) => value.toLocaleString("id-ID");

/** `value` null = belum ada datanya: kalimatnya saja, bukan 0. */
function Metric({ title, info, value, bar = null, children }: { title: string; info?: { term: string; text: string }; value: string | null; /** 0–100, digambar sebagai batang. */ bar?: number | null; children: ReactNode }) {
  return (
    <section className="surface px-5 py-4">
      {info ? <InfoTip heading="h2" label={title} term={info.term}>{info.text}</InfoTip> : <h2 className={LABEL_CLASS}>{title}</h2>}
      {value && <p className="mt-1 type-hero">{value}</p>}
      {bar !== null && <div aria-hidden className="well mt-3 h-4 overflow-hidden rounded-full"><div className="draw-in h-full rounded-full bg-accent forced-colors:bg-[CanvasText]" style={{ width: `${bar}%` }} /></div>}
      <p className="mt-2 max-w-prose text-lg">{children}</p>
    </section>
  );
}

const percent = (value: number | null) => (value === null ? null : `${value}%`);

function describeRamp({ days, maxRamp, rampLimit }: NonNullable<Metrics["fitness"]>) {
  const basis = `Dari ${days} hari data intervals.icu. `;
  if (maxRamp === null) return basis + "Kenaikan per minggu terlihat setelah datanya lebih dari seminggu.";
  return basis + (maxRamp <= 0 ? "Belum ada minggu yang naik." : `Kenaikan tercepat ${formatNumber(maxRamp)} per minggu; batas amannya ${formatNumber(rampLimit)}.`);
}

/** Ringkasan metrik sukses untuk pengguna sendiri (FR-QLT-02). */
export function MetricsView() {
  const { data, error, retry } = useLoad(fetchMetrics);
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <div role="status" aria-label="Memuat" className="h-96 surface" />;
  const { since, compliance, helpful, fitness, unsafe } = data;
  return (
    <>
      <p className="mt-2 mb-6 text-lg text-muted">{since ? `Sejak ${formatLongDate(since)}` : "Terisi setelah program pertamamu tersusun."}</p>
      <div className="flex flex-col gap-5">
        <Metric title="Kebugaran" info={{ term: "CTL", text: "Rata-rata beban latihan sekitar enam minggu. Naik pelan berarti badanmu makin siap." }} value={fitness && (fitness.days > 1 ? `${formatNumber(fitness.start)} → ${formatNumber(fitness.now)}` : formatNumber(fitness.now))}>{fitness ? describeRamp(fitness) : "Belum ada data kebugaran dari intervals.icu."}</Metric>
        <Metric title="Sesi yang kamu ikuti" value={percent(compliance.percent)} bar={compliance.percent}>{compliance.total === 0 ? "Belum ada sesi yang lewat." : `${compliance.followed} dari ${compliance.total} sesi sesuai atau sebagian sesuai rencana.`}</Metric>
        <Panel title="Penilaianmu untuk coach"><p className="max-w-prose text-lg">{helpful.total === 0 ? "Belum ada yang kamu nilai. Tombolnya ada di bawah ulasan ride dan jawaban coach." : `${helpful.up} dari ${helpful.total} membantu (${helpful.percent}%), ${unsafe} dinilai tidak aman.`}</p></Panel>
      </div>
    </>
  );
}
