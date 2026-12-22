import { searchWilayah } from "@server/wilayah";
import { z } from "zod";
import { withSession } from "./handler";

const querySchema = z.string().trim().min(3).max(100);

export const wilayahGET = withSession(async (_userId, request) => {
  const query = querySchema.parse(new URL(request.url).searchParams.get("q") ?? "");
  return Response.json({ items: await searchWilayah(query) });
});
