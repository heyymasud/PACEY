"use client";

import type { ZoneCard } from "@/entities/training-day";
import { describeZoneReason } from "../lib/zone-texts";
import { DecisionCard } from "./DecisionCard";
import { useT } from "@/shared/i18n";

/** Usulan zona HR di Hari ini (FR-DAT-06): ditulis ke intervals.icu hanya setelah Setuju. */
export function ZoneDecision({ card, onDecided }: { card: ZoneCard; onDecided: (message: string) => Promise<void> }) {
  const t = useT();
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title={t("Detak maksimalmu lebih tinggi")} from={t("{maxHr} bpm", { maxHr: card.from.maxHr })} to={t("{maxHr} bpm", { maxHr: card.to.maxHr })}
      reason={describeZoneReason(t, card)} rejectLabel={t("Tetap pakai zona lama")}
      onAccepted={() => onDecided(t("Zona detakmu diperbarui. Detak maksimal sebelumnya {maxHr} bpm.", { maxHr: card.from.maxHr }))}
      onRejected={() => onDecided(t("Usulan ditolak. Kalau tadi sempat menekan Setuju, cek zona detakmu di intervals.icu."))}
      onInvalid={() => onDecided(t("Usulan itu sudah tidak berlaku. Cek zona detakmu di intervals.icu."))}
    />
  );
}
