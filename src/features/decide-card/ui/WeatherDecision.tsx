import type { WeatherCard } from "@/entities/training-day";
import { describeWeatherChange } from "../lib/weather-texts";
import { DecisionCard } from "./DecisionCard";

/** Usulan cuaca di Hari ini dan halaman sesi (FR-WEA-03). `onDecided` memuat ulang layarnya dan menampilkan hasilnya. */
export function WeatherDecision({ card, onDecided }: { card: WeatherCard; onDecided: (message: string, sessionId?: string) => Promise<void> }) {
  const { from, to } = describeWeatherChange(card);
  return (
    <DecisionCard
      key={card.id} cardId={card.id} title={card.title} from={from} to={to} reason={card.reason} rejectLabel="Tetap sesuai rencana"
      onAccepted={(sessionId) => onDecided(`Sesi diubah: ${to}.`, sessionId)}
      onRejected={() => onDecided("Sesimu tetap sesuai rencana.")}
      onInvalid={() => onDecided("Usulan itu sudah tidak berlaku. Yang tampil sekarang adalah program terbarumu.")}
    />
  );
}
