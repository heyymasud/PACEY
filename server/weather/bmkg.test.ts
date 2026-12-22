import { expect, test } from "vitest";
import { hasForecast } from "./bmkg";

test.each([[200, true], [404, false], [503, null]])("BMKG %i → %s", async (status, expected) => {
  expect(await hasForecast("31.71.03.1001", async () => new Response("{}", { status }))).toBe(expected);
});

test("BMKG tidak terjangkau → null, bukan galat", async () => {
  expect(await hasForecast("31.71.03.1001", async () => { throw new TypeError("fetch failed"); })).toBeNull();
});
