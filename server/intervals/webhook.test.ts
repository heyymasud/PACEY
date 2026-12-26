import { expect, test } from "vitest";
import { parseWebhook } from "./webhook";

const event = (type: string) => ({ athlete_id: "i1", type, timestamp: "2026-12-22T06:40:47.011+00:00", activity: { id: "a1" } });

test("secret di body atau header Authorization diterima; selain itu ditolak", () => {
  const events = [event("ACTIVITY_ANALYZED")];
  expect(parseWebhook({ secret: "s", events }, null, "s")).toEqual([{ athleteId: "i1", intervalsId: "a1", deleted: false }]);
  expect(parseWebhook({ events }, "s", "s")).toHaveLength(1);
  expect(parseWebhook({ secret: "x", events }, null, "s")).toBeNull();
  expect(parseWebhook({ events }, null, "s")).toBeNull();
  expect(parseWebhook(null, null, "s")).toBeNull();
});

test("ride baru, hitung ulang, dan penghapusan diteruskan; bentuk tak dikenal diabaikan", () => {
  const events = [event("ACTIVITY_UPLOADED"), event("ACTIVITY_UPDATED"), { type: "CALENDAR_UPDATED", events: [] }, "aneh", event("ACTIVITY_ANALYZED"), event("ACTIVITY_DELETED")];
  expect(parseWebhook({ secret: "s", events }, null, "s")?.map((e) => e.deleted)).toEqual([false, false, true]);
});
