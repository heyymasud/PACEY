import type { ZoneCard } from "@/entities/training-day";
import { describeZoneReason } from "../lib/zone-texts";
import { DecisionCard } from "./DecisionCard";

/** Usulan zona HR di Hari ini (FR-DAT-06): ditulis ke intervals.icu hanya setelah Setuju. */
export function ZoneDecision({ card, onDecided }: { card: ZoneCard; onDecided: (message: string) => Promise<void> }) {
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title="Detak maksimalmu lebih tinggi" from={`${card.from.maxHr} bpm`} to={`${card.to.maxHr} bpm`}
      reason={describeZoneReason(card)} rejectLabel="Tetap pakai zona lama"
      onAccepted={() => onDecided(`Zona detakmu diperbarui. Detak maksimal sebelumnya ${card.from.maxHr} bpm.`)}
      onRejected={() => onDecided("Usulan ditolak. Kalau tadi sempat menekan Setuju, cek zona detakmu di intervals.icu.")}
      onInvalid={() => onDecided("Usulan itu sudah tidak berlaku. Cek zona detakmu di intervals.icu.")}
    />
  );
}
