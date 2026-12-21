import { expect, test } from "vitest";
import { logger } from "./index";

test("logger memakai level info secara default", () => {
  expect(logger.level).toBe(process.env.LOG_LEVEL ?? "info");
});
