// Bahasa untuk kalimat dari server (FR-ONB-02): dipasang sekali di pembungkus route handler dan job, lalu dibaca t() di mana pun di bawahnya.
import { AsyncLocalStorage } from "node:async_hooks";
import type { Language } from "../ai/voice";
import { EN } from "./en";

type Params = Record<string, string | number>;
const store = new AsyncLocalStorage<Language>();

export const runInLanguage = <T>(language: Language, work: () => T): T => store.run(language, work);
export const currentLanguage = (): Language => store.getStore() ?? "id";
/** Untuk Intl. */
export const currentLocale = (): string => (currentLanguage() === "en" ? "en-GB" : "id-ID");

/** Kuncinya kalimat Indonesia; yang tidak ada di kamus tampil apa adanya. `{n}` = isian, `{n|satu|banyak}` = kata menurut jumlahnya. Sama dengan src/shared/i18n (server tidak boleh mengimpor src). */
export function t(text: string, params: Params = {}): string {
  const found = currentLanguage() === "en" ? EN[text] ?? text : text;
  return found.replace(/\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g, (whole, name: string, one?: string, many?: string) => {
    const value = params[name];
    if (value === undefined) return whole;
    return one === undefined ? String(value) : String(Number(value) === 1 ? one : many);
  });
}
