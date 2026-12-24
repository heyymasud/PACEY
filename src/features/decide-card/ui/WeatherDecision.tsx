import type { WeatherCard } from "@/entities/training-day";
import { VerdictIcon } from "@/entities/weather";
import type { cardWarning } from "../lib/card-warning";
import { describeWeatherChange } from "../lib/weather-texts";
import { DecisionCard } from "./DecisionCard";

type WeatherDecisionProps = { card: WeatherCard; /** Putusan cuaca yang menyatu di kartu ini. */ warning: ReturnType<typeof cardWarning>; onDecided: (message: string, sessionId?: string) => Promise<void> };

/** Usulan cuaca di Hari ini dan halaman sesi (FR-WEA-03). `onDecided` memuat ulang layarnya dan menampilkan hasilnya. */
export function WeatherDecision({ card, warning, onDecided }: WeatherDecisionProps) {
  const { from, to } = describeWeatherChange(card);
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title={warning?.title ?? card.title} warning={warning ? { icon: <VerdictIcon level={warning.level} />, detail: warning.detail } : undefined} from={from} to={to} reason={card.reason} rejectLabel="Tetap sesuai rencana"
      onAccepted={(sessionId) => onDecided(`Sesi diubah: ${to}.`, sessionId)}
      onRejected={() => onDecided("Sesimu tetap sesuai rencana.")}
      onInvalid={() => onDecided("Usulan itu sudah tidak berlaku. Yang tampil sekarang adalah program terbarumu.")}
    />
  );
}
