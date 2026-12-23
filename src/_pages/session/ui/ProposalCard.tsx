import { describeSession } from "@/entities/training-day";
import { DecisionCard } from "@/features/decide-card";
import type { ReplaceCard } from "../model/types";

type ProposalCardProps = { card: ReplaceCard; takesFocus: boolean; onClosed: () => void; onChanged: (message: string, nextId?: string) => Promise<void> };

/** Kartu aksi "ganti sesi" (FR-PRG-07). */
export function ProposalCard({ card: { id, payload: { from, to } }, takesFocus, onClosed, onChanged }: ProposalCardProps) {
  const close = (message: string) => {
    onClosed();
    return onChanged(message);
  };
  return (
    <DecisionCard
      cardId={id} title="Usulan pengganti" from={describeSession(from)} to={describeSession(to)} reason={to.explanation} rejectLabel="Tolak, tetap sesi ini" takesFocus={takesFocus}
      onAccepted={(sessionId) => onChanged(`Sesi diganti: ${describeSession(to)}.`, sessionId)}
      onRejected={() => close("Usulan ditolak. Sesimu tetap.")}
      onInvalid={() => close("Programmu sudah berubah, jadi usulan itu tidak berlaku lagi. Minta usulan baru.")}
    />
  );
}
