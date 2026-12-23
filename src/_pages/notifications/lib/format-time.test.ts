import { expect, test } from "vitest";
import { formatTime } from "./format-time";

test("tanggal pendek dan jam 24 dalam Bahasa Indonesia", () => {
  expect(formatTime(new Date(2026, 11, 22, 18, 4).toISOString())).toBe("22 Des, 18.04");
});
