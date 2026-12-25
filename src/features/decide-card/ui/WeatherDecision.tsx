"use client";

import type { WeatherCard } from "@/entities/training-day";
import { VerdictIcon } from "@/entities/weather";
import type { cardWarning } from "../lib/card-warning";
import { describeWeatherChange } from "../lib/weather-texts";
import { DecisionCard } from "./DecisionCard";
import { useT } from "@/shared/i18n";

type WeatherDecisionProps = { card: WeatherCard; /** Putusan cuaca yang menyatu di kartu ini. */ warning: ReturnType<typeof cardWarning>; onDecided: (message: string, sessionId?: string) => Promise<void> };

/** Usulan cuaca di Hari ini dan halaman sesi (FR-WEA-03). `onDecided` memuat ulang layarnya dan menampilkan hasilnya. */
export function WeatherDecision({ card, warning, onDecided }: WeatherDecisionProps) {
  const t = useT();
  const { from, to } = describeWeatherChange(t, card);
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title={warning?.title ?? card.title} warning={warning ? { icon: <VerdictIcon level={warning.level} />, detail: warning.detail } : undefined} from={from} to={to} reason={card.reason} rejectLabel={t("Tetap sesuai rencana")}
      onAccepted={(sessionId) => onDecided(t("Sesi diubah: {to}.", { to }), sessionId)}
      onRejected={() => onDecided(t("Sesimu tetap sesuai rencana."))}
      onInvalid={() => onDecided(t("Usulan itu sudah tidak berlaku. Yang tampil sekarang adalah program terbarumu."))}
    />
  );
}
