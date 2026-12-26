"use client";

import { RateCoach, type Rating } from "@/features/rate-coach";
import type { Message } from "../model/types";

type AnswerRatingProps = { message: Message; /** Jawaban lama: dua ikon kecil, supaya obrolan tetap mudah dibaca. */ isCompact?: boolean; /** Pengguna mulai menilai. */ onStart?: () => void; onSaved: (rating: Rating) => void };

export function AnswerRating({ message: { id, rating }, ...props }: AnswerRatingProps) {
  return <RateCoach targetType="chat_message" targetId={id} saved={rating} {...props} />;
}
