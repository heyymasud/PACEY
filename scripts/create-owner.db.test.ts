// Butuh DB termigrasi.
import { randomUUID } from "node:crypto";
import { afterAll, expect, test, vi } from "vitest";
import { closeDb, getOwnerPool } from "../server/db";
import { createOwner } from "./create-owner";

vi.mock("../server/db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../server/db")>()),
  withUser: () => Promise.reject(new Error("athlete gagal")),
}));

afterAll(() => closeDb());

test("gagal di tengah → user dihapus lagi sehingga skrip bisa diulang", async () => {
  const email = `${randomUUID()}@uji.local`;
  await expect(createOwner(email, "Uji", "sandi-uji-123")).rejects.toThrow("athlete gagal");
  const { rowCount } = await getOwnerPool().query('select 1 from "user" where email = $1', [email]);
  expect(rowCount).toBe(0);
});
