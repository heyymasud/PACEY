import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { manifest } from "./manifest";

test("warna manifest sama dengan token --c-ground terang", () => {
  const ground = /--c-ground: (#[0-9a-f]{6})/.exec(readFileSync("src/_app/styles/tokens.css", "utf8"))?.[1];
  expect(manifest()).toMatchObject({ background_color: ground, theme_color: ground });
});
