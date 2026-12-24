import type { ZoneCard } from "@/entities/training-day";
import { describeZoneReason } from "../lib/zone-texts";
import { DecisionCard } from "./DecisionCard";

/** Usulan zona HR di Hari ini (FR-DAT-06): ditulis ke intervals.icu hanya setelah Setuju. */
export function ZoneDecision({ card, onDecided }: { card: ZoneCard; onDecided: (message: string) => Promise<void> }) {
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title="HR maksimalmu lebih tinggi" from={`${card.from.maxHr} bpm`} to={`${card.to.maxHr} bpm`}
      reason={describeZoneReason(card)} rejectLabel="Tetap pakai zona lama"
      onAccepted={() => onDecided(`Zona HR diperbarui. HR maksimal sebelumnya ${card.from.maxHr} bpm.`)}
      onRejected={() => onDecided("Usulan ditolak. Kalau tadi sempat menekan Setuju, cek zona HR-mu di intervals.icu.")}
      onInvalid={() => onDecided("Usulan itu sudah tidak berlaku. Cek zona HR-mu di intervals.icu.")}
    />
  );
}
