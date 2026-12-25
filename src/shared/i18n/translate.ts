export type Language = "id" | "en";
export type Dictionary = Record<string, string>;
type Params = Record<string, string | number | null>;

/** Kuncinya kalimat Indonesia itu sendiri; yang tidak ada di kamus tampil apa adanya, jadi menerjemahkan dua kali tidak merusak. "Santai§nada" = kata yang sama dengan arti lain; bagian setelah § tidak tampil. */
export type T = { <S extends string | undefined>(text: S, params?: Params): S extends string ? string : undefined; language: Language; /** Untuk Intl. */ locale: string };

export const LANGUAGE_COOKIE = "pacey_lang";
export const LANGUAGE_MAX_AGE_S = 31_536_000;
export const readLanguage = (value: string | undefined): Language => (value === "en" ? "en" : "id");

/** `{n}` = isian; `{n|satu|banyak}` = kata menurut jumlahnya (bentuk jamak bahasa Inggris). */
const fill = (text: string, params: Params) =>
  text.replace(/\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g, (whole, name: string, one?: string, many?: string) => {
    const value = params[name];
    if (value === undefined) return whole;
    return one === undefined ? String(value) : String(Number(value) === 1 ? one : many);
  });

export function createT(language: Language, dictionary: Dictionary = {}): T {
  const translate = (text: string | undefined, params?: Params) => {
    if (text === undefined) return undefined;
    const found = dictionary[text] ?? text.split("§", 1)[0] ?? text;
    return params ? fill(found, params) : found;
  };
  return Object.assign(translate as T, { language, locale: language === "en" ? "en-GB" : "id-ID" });
}
