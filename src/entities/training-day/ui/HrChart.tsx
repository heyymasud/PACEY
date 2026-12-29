"use client";

import { useId } from "react";
import { hrChartShape } from "../lib/hr-chart";
import type { RideHr } from "../model/types";
import { type T, useT } from "@/shared/i18n";

const FILLS = ["fill-zone-1", "fill-zone-2", "fill-zone-3", "fill-zone-4"];

function describe(t: T, { perMinute, avgBpm, maxBpm }: RideHr): string {
  return [t("Detak jantung selama {length} menit", { length: perMinute.length }), avgBpm !== null && t("rata-rata {avgBpm} bpm", { avgBpm }), maxBpm !== null && t("tertinggi {maxBpm} bpm", { maxBpm })].filter(Boolean).join(", ");
}

function MinuteAxis({ minutes }: { minutes: number }) {
  const t = useT();
  return <div aria-hidden className="mt-1.5 flex justify-between text-sm text-muted"><span>0</span><span className="hidden min-[21rem]:inline">{Math.round(minutes / 2)}</span><span>{t("{minutes} menit", { minutes })}</span></div>;
}

type Marker = { from: number; to: number };
/** Titik menit ke-n ada di (n - 1) / (jumlah - 1); tandanya melebar setengah menit ke tiap sisi. */
function markerSpan({ from, to }: Marker, minutes: number) {
  const left = Math.max(0, ((from - 1.5) / (minutes - 1)) * 100);
  return { left: `${left}%`, width: `${Math.min(100, ((to - 0.5) / (minutes - 1)) * 100) - left}%` };
}

/** Di atas grafiknya, tepat di tengah tandanya tetapi tidak keluar kartu. */
function MarkerLabel({ marker: { from, to }, minutes }: { marker: Marker; minutes: number }) {
  const t = useT();
  const center = Math.min(82, Math.max(18, (((from + to) / 2 - 1) / (minutes - 1)) * 100));
  return <div aria-hidden className="relative h-7"><span style={{ left: `${center}%` }} className="absolute bottom-1.5 -translate-x-1/2 text-sm font-semibold whitespace-nowrap text-mark">{t("Menit {from}–{to}", { from, to })}</span></div>;
}

/** Naik turunnya detak selama ride, berwarna menurut zonanya. Menit per zona harus tertulis di layar yang sama atau di tautannya. */
export function HrChart({ hr, target = null, marker = null, isDetailed = false }: { hr: RideHr; /** Zona target sesinya. */ target?: number | null; /** Bagian yang ditandai, dalam menit mulai 1. */ marker?: { from: number; to: number } | null; /** Dengan garis patokan dan menit. */ isDetailed?: boolean }) {
  const t = useT();
  const id = useId();
  const shape = hrChartShape(hr, target);
  if (!shape) return null;
  return (
    <div role="img" aria-label={describe(t, hr)} className={isDetailed ? "pl-9" : ""}>
      {marker && <MarkerLabel marker={marker} minutes={hr.perMinute.length} />}
      <div className={`relative ${isDetailed ? "h-44" : "h-24"}`}>
        {marker && <span aria-hidden style={markerSpan(marker, hr.perMinute.length)} className="absolute inset-y-0 border-x border-t-2 border-mark bg-mark/10" />}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="draw-in absolute inset-0 size-full overflow-visible">
          <linearGradient id={`${id}-pudar`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="white" /><stop offset="1" stopColor="white" stopOpacity=".3" /></linearGradient>
          <mask id={`${id}-bidang`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><path d={shape.area} fill={`url(#${id}-pudar)`} /></mask>
          <g mask={`url(#${id}-bidang)`}>
            {shape.bands.map(({ zone, x, width }) => <rect key={x} x={x} y="0" width={width} height="100" className={FILLS[Math.min(zone, FILLS.length) - 1]} />)}
          </g>
          {isDetailed && shape.guides.map(({ bpm, y }) => <line key={bpm} x1="0" x2="100" y1={y} y2={y} strokeDasharray="3 5" vectorEffect="non-scaling-stroke" className="stroke-muted" />)}
          <path d={shape.line} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-ink" />
        </svg>
        {/* Angka atas di atas garisnya, angka bawah di bawah garisnya, supaya tidak bertumpuk saat berdekatan. */}
        {isDetailed && shape.guides.map(({ bpm, y }, i) => <span key={bpm} aria-hidden style={{ top: `${y}%` }} className={`absolute -left-9 text-sm leading-tight font-semibold ${i === shape.guides.length - 1 ? "-translate-y-3/4" : "-translate-y-1/4"}`}>{bpm}</span>)}
      </div>
      {isDetailed && <MinuteAxis minutes={hr.perMinute.length} />}
    </div>
  );
}
