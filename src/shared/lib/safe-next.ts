const BASE = "http://internal.invalid";

/** Hanya path internal yang boleh jadi tujuan setelah login (cegah open redirect). */
export function safeNext(next: string | null | undefined, fallback: string): string {
  if (!next?.startsWith("/")) return fallback;
  try {
    // Pakai parser yang sama dengan browser: ia membuang tab/newline, jadi "/\t/x" berarti "//x".
    const url = new URL(next, BASE);
    if (url.origin !== BASE || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
