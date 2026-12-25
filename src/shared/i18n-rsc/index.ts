// Terjemahan untuk layout dan halaman yang digambar di server. Komponen klien memakai useT dari @/shared/i18n.
import { cookies } from "next/headers";
import { cache } from "react";
import { EN } from "./en";
import { createT, type Dictionary, type Language, LANGUAGE_COOKIE, readLanguage } from "../i18n";

export const dictionaryFor = (language: Language): Dictionary => (language === "en" ? EN : {});

/** Bahasa permintaan ini. Untuk yang sudah login, proxy.ts menyamakan cookie-nya dengan pilihan di akun. */
export const getLanguage = cache(async (): Promise<Language> => readLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value));
export const getT = cache(async () => {
  const language = await getLanguage();
  return createT(language, dictionaryFor(language));
});

/** generateMetadata halaman: "Masuk" → "Masuk — PACEY". */
export const pageTitle = (title: string) => async () => ({ title: `${(await getT())(title)} — PACEY` });
