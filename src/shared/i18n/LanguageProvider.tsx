"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import { createT, type Dictionary, type Language, type T } from "./translate";

const LanguageContext = createContext<T>(createT("id"));

/** Kamusnya dikirim dari server, jadi pengguna bahasa Indonesia tidak mengunduhnya. */
export function LanguageProvider({ language, dictionary, children }: { language: Language; dictionary: Dictionary; children: ReactNode }) {
  // `t` ikut di daftar dependensi efek dan callback pemakainya, jadi harus tetap sama antar-render.
  const t = useMemo(() => createT(language, dictionary), [language, dictionary]);
  return <LanguageContext value={t}>{children}</LanguageContext>;
}

export const useT = (): T => useContext(LanguageContext);
