import { ratingSchema, saveRating } from "@server/rating";
import { withSession } from "./handler";

export const ratingPOST = withSession(async (userId, request) => {
  const rating = ratingSchema.parse(await request.json());
  await saveRating(userId, rating);
  return Response.json({ value: rating.value, reason: rating.reason, note: rating.note });
});
