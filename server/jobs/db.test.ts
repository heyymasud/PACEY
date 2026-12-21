// Butuh DB termigrasi (skema pgboss).
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createBoss, createUserQueue, enqueueForUser } from "./index";

const boss = createBoss(process.env.DATABASE_SYSTEM_URL ?? "");
const queue = `uji.${randomUUID()}`;

beforeAll(async () => {
  await boss.start();
  await createUserQueue(boss, queue);
});

afterAll(async () => {
  await boss.deleteQueue(queue);
  await boss.stop({ graceful: false });
});

test("singletonKey: slot yang sama untuk pengguna yang sama tidak dobel", async () => {
  const first = await enqueueForUser(boss, queue, "u1", "2026-12-21");
  const dup = await enqueueForUser(boss, queue, "u1", "2026-12-21");
  const otherDay = await enqueueForUser(boss, queue, "u1", "2026-12-22");
  expect(first).not.toBeNull();
  expect(dup).toBeNull();
  expect(otherDay).not.toBeNull();
});
