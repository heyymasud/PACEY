"use client";

import { describeSession } from "@/entities/training-day";
import { DecisionCard } from "@/features/decide-card";
import type { ReplaceCard } from "../model/types";
import { useT } from "@/shared/i18n";

type ProposalCardProps = { card: ReplaceCard; takesFocus: boolean; onClosed: () => void; onChanged: (message: string, nextId?: string) => Promise<void> };

/** Kartu aksi "ganti sesi" (FR-PRG-07). */
export function ProposalCard({ card: { id, payload: { from, to } }, takesFocus, onClosed, onChanged }: ProposalCardProps) {
  const t = useT();
  const close = (message: string) => {
    onClosed();
    return onChanged(message);
  };
  return (
    <DecisionCard
      cardId={id} title={t("Usulan pengganti")} from={describeSession(t, from)} to={describeSession(t, to)} reason={to.explanation} rejectLabel={t("Tolak, tetap sesi ini")} takesFocus={takesFocus}
      onAccepted={(sessionId) => onChanged(t("Sesi diganti: {session}.", { session: describeSession(t, to) }), sessionId)}
      onRejected={() => close(t("Usulan ditolak. Sesimu tetap."))}
      onInvalid={() => close(t("Programmu sudah berubah, jadi usulan itu tidak berlaku lagi. Minta usulan baru."))}
    />
  );
}
