import { RateCoach, type Rating } from "@/features/rate-coach";
import type { Message } from "../model/types";

const RATED = { up: "Kamu menilai: membantu", down: "Kamu menilai: tidak membantu" } as const;

type AnswerRatingProps = { message: Message; /** Pengguna mulai menilai. */ onStart?: () => void; onSaved: (rating: Rating) => void };

/** Untuk jawaban terakhir: tombolnya langsung tampil. */
export function AnswerRating({ message: { id, rating }, onStart, onSaved }: AnswerRatingProps) {
  return <RateCoach targetType="chat_message" targetId={id} saved={rating} onStart={onStart} onSaved={onSaved} />;
}

/** Untuk jawaban lama: terlipat, supaya obrolan tetap mudah dibaca. */
export function FoldedRating({ message, onSaved }: AnswerRatingProps) {
  const { rating } = message;
  return (
    <details className="min-w-0 flex-1">
      <summary className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4 hover:decoration-2">{rating ? RATED[rating.value] : "Nilai jawaban ini"}</summary>
      <AnswerRating message={message} onSaved={onSaved} />
    </details>
  );
}
