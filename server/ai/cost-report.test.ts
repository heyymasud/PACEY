// Butuh DB termigrasi.
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { closeDb, getSystemDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { JOBS } from "../jobs";
import { createFakeBoss } from "../jobs/fake-boss";
import { describeCost, reportAiCost } from "./cost-report";

const model = `uji-${randomUUID()}`;
let adminId = "";
let userId = "";
beforeAll(async () => {
  [adminId, userId] = [await createTestUser(), await createTestUser()];
  await withUser(adminId, (trx) => trx.updateTable("athlete").set({ role: "admin" }).execute());
});
afterAll(async () => {
  await getSystemDb().deleteFrom("ai_call").where("model", "like", `${model}%`).execute();
  await deleteTestUsers([adminId, userId]);
  await closeDb();
});

test("kalimat laporan menyebut total, yang lewat anggaran, dan yang belum terhitung", () => {
  expect(describeCost({ totalUsd: 4.256, users: 3, overBudget: 1, uncounted: [] }, 2)).toBe("Total $4,26 dari 3 pengguna. 1 pengguna di atas $2,00.");
  expect(describeCost({ totalUsd: 0, users: 1, overBudget: 0, uncounted: ["x"] }, 2)).toBe("Total $0,00 dari 1 pengguna. Tidak ada yang di atas $2,00. Belum terhitung: x.");
});

test("NFR-CST-01: hanya bulan lalu menurut WIB, dikirim ke admin saja tanpa nama pengguna", async () => {
  const call = (suffix: string, created_at: string) => getSystemDb().insertInto("ai_call").values({ user_id: userId, task: "chat", model: model + suffix, status: "ok", latency_ms: 1, created_at: new Date(created_at) }).execute();
  await call("-masuk", "2031-02-28T16:59:00Z"); // 23.59 WIB, hari terakhir Februari
  await call("-awal", "2031-01-31T17:00:00Z"); // 00.00 WIB, 1 Februari
  await call("-luar", "2031-02-28T17:00:00Z"); // sudah 1 Maret
  const { boss, sent } = createFakeBoss();
  await reportAiCost(boss, new Date("2031-03-01T01:00:00Z"));
  const read = (id: string) => withUser(id, (trx) => trx.selectFrom("notification").select(["kind", "title", "body"]).execute());
  const [report, ...rest] = await read(adminId);
  expect(rest).toEqual([]);
  expect(report).toMatchObject({ kind: "biaya_ai", title: "Biaya AI Februari 2031" });
  expect(report?.body).toContain(`${model}-masuk`);
  expect(report?.body).toContain(`${model}-awal`);
  expect(report?.body).not.toContain(`${model}-luar`);
  expect(report?.body).not.toContain(userId);
  expect(await read(userId)).toEqual([]);
  expect(sent.filter(({ name, data }) => name === JOBS.push && data.userId === adminId)).toHaveLength(1);
});
