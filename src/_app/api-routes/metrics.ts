import { loadMetrics } from "@server/metrics";
import { withSession } from "./handler";

export const metricsGET = withSession(async (userId) => Response.json(await loadMetrics(userId), { headers: { "cache-control": "no-store" } }));
