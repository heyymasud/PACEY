import { apiFetch } from "@/shared/api";

export type RatingReason = "tidak_akurat" | "tidak_relevan" | "tidak_aman" | "lainnya";
export type Rating = { value: "up" | "down"; reason: RatingReason | null; note: string | null };
export type RatingTarget = { targetType: "insight" | "chat_message"; targetId: string };

export const saveRating = (target: RatingTarget, rating: Rating) => apiFetch<Rating>("/api/ratings", { method: "POST", body: { ...target, ...rating } });
