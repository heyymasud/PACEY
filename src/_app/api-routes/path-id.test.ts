import { SessionNotFoundError } from "@server/session/errors";
import { expect, test } from "vitest";
import { pathId } from "./path-id";

test("id dari alamat; bentuk lain ditolak", () => {
  expect(pathId(new Request("https://x/api/sessions/42"))).toBe("42");
  expect(pathId(new Request("https://x/api/sessions/42/move"))).toBe("42");
  for (const id of ["abc", "-1", "1e3", "9".repeat(19), ""]) expect(() => pathId(new Request(`https://x/api/sessions/${id}`))).toThrow(SessionNotFoundError);
});
