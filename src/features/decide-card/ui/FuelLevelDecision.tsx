"use client";

import type { FuelLevelCard } from "@/entities/training-day";
import { DecisionCard } from "./DecisionCard";
import { useT } from "@/shared/i18n";

/** Usulan level fueling Terlatih di Hari ini (FR-FUE-06, BR-FUE-02): berlaku hanya setelah Setuju. */
export function FuelLevelDecision({ card, onDecided }: { card: FuelLevelCard; onDecided: (message: string) => Promise<void> }) {
  const t = useT();
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title={t("Perutmu siap makan lebih banyak?")} from={t("60 g/jam")} to={t("90 g/jam")}
      reason={t("Kebugaranmu {ctl} dan kamu sudah {longRides} kali ride di atas 2,5 jam. Kalau setuju, batas karbo untuk ride sepanjang itu naik, asal ada campuran glukosa dan fruktosa. Naikkan pelan-pelan. Kalau mual, kembali ke Standar di Stok fueling.", { ctl: card.ctl, longRides: card.longRides })}
      rejectLabel={t("Tetap Standar")}
      onAccepted={() => onDecided(t("Level fueling-mu sekarang Terlatih. Berlaku untuk ride di atas 2,5 jam."))}
      onRejected={() => onDecided(t("Level fueling-mu tetap Standar."))}
      onInvalid={() => onDecided(t("Usulan itu sudah tidak berlaku. Level fueling-mu tidak berubah."))}
    />
  );
}
