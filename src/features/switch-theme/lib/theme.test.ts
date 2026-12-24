import { runInNewContext } from "node:vm";
import { expect, test } from "vitest";
import { THEME_SCRIPT } from "./theme";

/** Menjalankan skrip <head> apa adanya, tanpa modul lain di sekitarnya. */
function run(saved: string | null, phoneIsDark: boolean) {
  const root = { dataset: {} as { theme?: string } };
  let color = "";
  const changes: (() => void)[] = [];
  const phone = { matches: phoneIsDark, addEventListener: (_: string, listener: () => void) => changes.push(listener) };
  runInNewContext(THEME_SCRIPT, {
    localStorage: { getItem: () => { if (saved === "diblokir") throw new Error("SecurityError"); return saved; } },
    matchMedia: () => phone,
    addEventListener: () => undefined,
    getComputedStyle: () => ({ getPropertyValue: () => " #123456" }),
    document: { documentElement: root, querySelector: () => ({ setAttribute: (_: string, value: string) => { color = value; } }) },
  });
  return { root, color, switchPhone: (isDark: boolean) => { phone.matches = isDark; changes.forEach((notify) => notify()); } };
}

test.each([
  [null, true, "dark"],
  [null, false, "light"],
  ["ikuti", true, "dark"],
  ["terang", true, "light"],
  ["gelap", false, "dark"],
  ["diblokir", true, "dark"],
])("tersimpan %s, HP gelap %s: tampil %s", (saved, phoneIsDark, expected) => {
  const { root, color } = run(saved, phoneIsDark);
  expect(root.dataset.theme).toBe(expected);
  expect(color).toBe("#123456");
});

test("mode HP berubah: layar ikut, kecuali modenya dipilih sendiri", () => {
  const following = run(null, false);
  following.switchPhone(true);
  expect(following.root.dataset.theme).toBe("dark");
  const fixed = run("terang", false);
  fixed.switchPhone(true);
  expect(fixed.root.dataset.theme).toBe("light");
});
