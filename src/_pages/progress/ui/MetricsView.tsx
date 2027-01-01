"use client";

import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { formatLongDate } from "@/entities/training-day";
import { useLoad } from "@/shared/lib";
import { InfoTip, LABEL_CLASS, ListSkeleton, LoadError, Panel, PanelPart, VALUE_CLASS } from "@/shared/ui";
import { fetchMetrics, type Metrics } from "../api/fetch-metrics";
import { type T, useT } from "@/shared/i18n";

const formatNumber = (t: T, value: number) => value.toLocaleString(t.locale);

/** `value` null = belum ada datanya: kalimatnya saja, bukan 0. */
function Metric({ title, info, value, bar = null, children }: { title: string; info?: { term: string; text: string }; value: ReactNode | null; /** 0–100, digambar sebagai batang. */ bar?: number | null; children: ReactNode }) {
  return (
    <PanelPart>
      {info ? <InfoTip heading="h3" label={title} term={info.term}>{info.text}</InfoTip> : <h3 className={LABEL_CLASS}>{title}</h3>}
      {value && <p className={`mt-0.5 flex flex-wrap items-center gap-x-2 ${VALUE_CLASS}`}>{value}</p>}
      {bar !== null && <div aria-hidden className="well mt-3 h-4 overflow-hidden rounded-full"><div className="draw-in h-full rounded-full bg-accent forced-colors:bg-[CanvasText]" style={{ width: `${bar}%` }} /></div>}
      <p className="mt-2 max-w-prose text-base">{children}</p>
    </PanelPart>
  );
}

const percent = (value: number | null) => (value === null ? null : `${value}%`);

function describeRamp(t: T, { days, maxRamp, rampLimit }: NonNullable<Metrics["fitness"]>) {
  const basis = `${t("Dari {days} hari data intervals.icu.", { days })} `;
  if (maxRamp === null) return basis + t("Kenaikan per minggu terlihat setelah datanya lebih dari seminggu.");
  return basis + (maxRamp <= 0 ? t("Belum ada minggu yang naik.") : t("Kenaikan tercepat {number} per minggu; batas amannya {number2}.", { number: formatNumber(t, maxRamp), number2: formatNumber(t, rampLimit) }));
}

/** Ringkasan metrik sukses untuk pengguna sendiri (FR-QLT-02). */
export function MetricsView() {
  const t = useT();
  const { data, error, retry } = useLoad(fetchMetrics);
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <ListSkeleton rows={3} />;
  const { since, compliance, helpful, fitness, unsafe } = data;
  return (
    <>
      {!since && <p className="mb-3 text-base text-muted">{t("Terisi setelah program pertamamu tersusun.")}</p>}
      <Panel title={since ? t("Sejak {longDate}", { longDate: formatLongDate(t, since) }) : undefined}>
        <Metric title={t("Kebugaran")} info={{ term: "CTL", text: t("Rata-rata beban latihan sekitar enam minggu. Naik pelan berarti badanmu makin siap.") }} value={fitness && (fitness.days > 1 ? <>{formatNumber(t, fitness.start)}<ArrowRight aria-hidden size={22} className="shrink-0" /><span className="sr-only">{t("menjadi")}</span>{formatNumber(t, fitness.now)}</> : formatNumber(t, fitness.now))}>{fitness ? describeRamp(t, fitness) : t("Belum ada data kebugaran dari intervals.icu.")}</Metric>
        <Metric title={t("Sesi yang kamu ikuti")} value={compliance.percent === 0 ? t("{done} dari {total}", { done: compliance.followed, total: compliance.total }) : percent(compliance.percent)} bar={compliance.percent}>{compliance.total === 0 ? t("Belum ada sesi yang lewat.") : compliance.followed === 0 ? t("Sesi sesuai rencana. Sesi berikutnya ada di Hari ini.") : t("{followed} dari {total} sesi sesuai atau sebagian sesuai rencana.", { followed: compliance.followed, total: compliance.total })}</Metric>
        <Metric title={t("Penilaianmu untuk coach")} value={null}>{helpful.total === 0 ? t("Belum ada yang kamu nilai. Tombolnya ada di bawah ulasan ride dan jawaban coach.") : t("{up} dari {total} membantu ({percent}%), {unsafe} dinilai tidak aman.", { up: helpful.up, total: helpful.total, percent: helpful.percent, unsafe })}</Metric>
      </Panel>
    </>
  );
}
