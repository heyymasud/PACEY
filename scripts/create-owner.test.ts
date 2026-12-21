import { expect, test } from "vitest";
import { createOwner } from "./create-owner";

test("kata sandi < 8 karakter ditolak sebelum menyentuh DB", async () => {
  await expect(createOwner("a@uji.local", "A", "1234567")).rejects.toThrow("minimal 8 karakter");
});
