"use client";

import { type ReactNode, useRef } from "react";
import { formatDayNumber, SessionBars } from "@/entities/training-day";
import { DecisionCard } from "@/features/decide-card";
import { describeCard, describeOutcome } from "../lib/card-texts";
import type { ChatCard } from "../model/types";
import { type T, useT } from "@/shared/i18n";

type Rows = { from?: string; to?: string; fromPicture?: ReactNode; toPicture?: ReactNode; toLabel: string; isTitleHidden?: boolean };

/** Baris "Dari" dan tujuannya, bergambar bila isi sesinya diketahui. */
function describeRows(t: T, card: ChatCard): Rows {
  if (card.kind === "event") return { toLabel: t("Dicatat") };
  if (card.kind !== "geser" && card.kind !== "ganti") return { toLabel: t("Menjadi") };
  const { from } = card.payload;
  const fromPicture = card.plan && <SessionBars session={{ ...card.plan, durationMin: from.durationMin }} />;
  if (card.kind === "ganti") return { toLabel: t("Menjadi"), fromPicture, toPicture: <SessionBars session={card.payload.to} /> };
  return { toLabel: t("Pindah ke"), from: formatDayNumber(t, card.payload.from.date), to: formatDayNumber(t, card.payload.to.date), fromPicture, toPicture: fromPicture, isTitleHidden: true };
}

/** Usulan coach; setelah diputuskan tinggal satu baris hasilnya, yang menerima fokus dari tombol yang hilang. */
export function ProposalCard({ card, onDecided }: { card: ChatCard; onDecided: (status: ChatCard["status"]) => Promise<void> }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const finish = async (status: ChatCard["status"]) => {
    await onDecided(status);
    if (document.activeElement === document.body) ref.current?.focus({ preventScroll: true }); // pengguna mungkin sudah mengetik
  };
  const { from, to, ...rows } = describeRows(t, card);
  const texts = describeCard(t, card);
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      {card.status === "pending"
        ? <DecisionCard cardId={card.id} {...texts} from={from ?? texts.from} to={to ?? texts.to} rows={rows} rejectLabel={t("Tolak")} onAccepted={() => finish("accepted")} onRejected={() => finish("rejected")} onInvalid={() => finish("invalid")} />
        : <p className="well rounded-control px-4 py-3 text-base font-semibold">{describeOutcome(t, card)}</p>}
    </div>
  );
}
