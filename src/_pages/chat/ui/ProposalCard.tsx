import { useRef } from "react";
import { DecisionCard } from "@/features/decide-card";
import { describeCard, describeOutcome } from "../lib/card-texts";
import type { ChatCard } from "../model/types";

/** Usulan coach; setelah diputuskan tinggal satu baris hasilnya, yang menerima fokus dari tombol yang hilang. */
export function ProposalCard({ card, onDecided }: { card: ChatCard; onDecided: (status: ChatCard["status"]) => Promise<void> }) {
  const ref = useRef<HTMLDivElement>(null);
  const finish = async (status: ChatCard["status"]) => {
    await onDecided(status);
    ref.current?.focus({ preventScroll: true });
  };
  return (
    <div ref={ref} tabIndex={-1} className="mt-3 outline-none">
      {card.status === "pending"
        ? <DecisionCard cardId={card.id} {...describeCard(card)} rejectLabel="Tolak" onAccepted={() => finish("accepted")} onRejected={() => finish("rejected")} onInvalid={() => finish("invalid")} />
        : <p className="border-l border-rule pl-3 text-lg font-semibold">{describeOutcome(card)}</p>}
    </div>
  );
}
