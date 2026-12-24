export type Theme = "ikuti" | "terang" | "gelap";

const KEY = "pacey-tampilan";
const listeners = new Set<() => void>();

/** Memasang data-theme sebelum halaman digambar. Isinya dikirim sebagai teks ke <head>, jadi tidak boleh memakai apa pun dari luar fungsi ini. */
export function applyTheme() {
  let saved: string | null = null;
  try { saved = localStorage.getItem("pacey-tampilan"); } catch { /* penyimpanan diblokir: ikuti HP */ }
  const isDark = saved === "gelap" || (saved !== "terang" && matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.dataset.theme = isDark ? "dark" : "light";
  // Bilah status HP mengikuti latar yang tampil, bukan mode HP.
  const meta = document.querySelector('meta[name="theme-color"]') ?? document.head.appendChild(Object.assign(document.createElement("meta"), { name: "theme-color" }));
  meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--c-ground").trim());
}

export const THEME_SCRIPT = `{const f=${applyTheme};f();matchMedia("(prefers-color-scheme: dark)").addEventListener("change",f);addEventListener("DOMContentLoaded",f)}`;

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "terang" || saved === "gelap" ? saved : "ikuti";
  } catch {
    return "ikuti";
  }
}

export function saveTheme(theme: Theme) {
  try { localStorage.setItem(KEY, theme); } catch { /* tidak tersimpan: tetap mengikuti HP */ }
  applyTheme();
  listeners.forEach((notify) => notify());
}

export function subscribeTheme(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}
