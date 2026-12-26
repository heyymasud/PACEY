"use client";

import { Feather } from "lucide-react";
import { dialArcs } from "../lib/dial";
import type { Session } from "../model/types";
import { useT } from "@/shared/i18n";

const CENTER = 140;
const RADIUS = 104;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 5;
const WIDTH = { core: 32, easy: 14, single: 22 };
/** Busur lebih pendek dari ini tidak muat angka. */
const MIN_LABEL_SHARE = 0.1;
const STROKES = ["stroke-zone-1", "stroke-zone-2", "stroke-zone-3", "stroke-zone-4"];
const strokeFor = (zone: number) => STROKES[Math.min(zone, STROKES.length) - 1];

/** Gambar khas sesi: satu putaran = durasi, busur tebal = blok inti. Teks lengkapnya ditulis di sebelahnya, jadi warna bukan satu-satunya penanda. */
export function SessionDial({ session, isSmall = false }: { session: Pick<Session, "durationMin" | "blocks" | "zoneTarget">; /** Di samping teks: tanpa menit tiap blok, angkanya lebih besar. */ isSmall?: boolean }) {
  const t = useT();
  const arcs = dialArcs(session);
  const isRest = arcs.length === 0;
  return (
    <div role="img" aria-label={isRest ? t("Istirahat") : t("{durationMin} menit", { durationMin: session.durationMin })} className={`relative aspect-square max-w-full shrink-0 ${isSmall ? "w-30" : "mx-auto w-50 [@media(max-height:47.5rem)]:w-44 lg:in-data-wide:w-60"}`}>
      <svg aria-hidden viewBox="0 0 280 280" className="absolute -inset-[8%] size-[116%]">
        {arcs.map(({ minutes, zone, isCore, start, share }) => {
          const gap = arcs.length > 1 ? GAP : 0;
          const middle = (start + share / 2) * 2 * Math.PI - Math.PI / 2;
          return (
            <g key={start}>
              <circle
                cx={CENTER} cy={CENTER} r={RADIUS} fill="none" transform={`rotate(-90 ${CENTER} ${CENTER})`}
                className={`draw-arc ${strokeFor(zone)}`} strokeWidth={isCore ? WIDTH.core : arcs.length > 1 ? WIDTH.easy : WIDTH.single}
                strokeDasharray={`${Math.max(0, share * LENGTH - gap)} ${LENGTH}`} strokeDashoffset={-(start * LENGTH + gap / 2)}
              />
              {!isSmall && isCore && share >= MIN_LABEL_SHARE && <text x={CENTER + RADIUS * Math.cos(middle)} y={CENTER + RADIUS * Math.sin(middle)} textAnchor="middle" dominantBaseline="central" className="fade-in fill-on-zone dial-block">{minutes}</text>}
            </g>
          );
        })}
        {isRest && <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" className="stroke-rule" strokeWidth={WIDTH.easy} />}
        {isRest ? <Feather x={CENTER - 30} y={CENTER - 30} width={60} height={60} strokeWidth={1.8} /> : (
          <>
            <text x={CENTER} y={CENTER + (isSmall ? 12 : 10)} textAnchor="middle" className="fill-ink dial-value">{session.durationMin}</text>
            <text x={CENTER} y={CENTER + (isSmall ? 46 : 38)} textAnchor="middle" className={`fill-muted ${isSmall ? "dial-unit-small" : "dial-unit"}`}>{t("menit")}</text>
          </>
        )}
      </svg>
    </div>
  );
}
