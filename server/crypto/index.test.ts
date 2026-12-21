import { randomBytes } from "node:crypto";
import { beforeEach, expect, test } from "vitest";
import { decrypt, encrypt } from "./index";

beforeEach(() => {
  process.env.APP_ENCRYPTION_KEY = randomBytes(32).toString("base64");
});

test("enkripsi lalu dekripsi mengembalikan teks asli", () => {
  expect(decrypt(encrypt("token-rahasia"))).toBe("token-rahasia");
});

test("IV acak: nilai sama → ciphertext beda", () => {
  expect(encrypt("a").equals(encrypt("a"))).toBe(false);
});

test("data diubah → dekripsi gagal (autentikasi GCM)", () => {
  const data = encrypt("token");
  data[data.length - 1] = (data[data.length - 1] ?? 0) ^ 1;
  expect(() => decrypt(data)).toThrow();
});

test("kunci bukan 32 byte → error jelas", () => {
  process.env.APP_ENCRYPTION_KEY = "pendek";
  expect(() => encrypt("x")).toThrow(/32 byte/);
});
