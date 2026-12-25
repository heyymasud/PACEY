"use client";

import { type Language, useT } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { useApplyLanguage } from "../model/use-apply-language";

/** Nama bahasa ditulis dalam bahasanya sendiri, jadi tidak diterjemahkan. */
export const LANGUAGE_NAMES: Record<Language, string> = { id: "Bahasa Indonesia", en: "English" };
export const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [{ value: "id", label: LANGUAGE_NAMES.id }, { value: "en", label: LANGUAGE_NAMES.en }];

/** Satu tombol ke bahasa yang satunya, untuk layar sebelum onboarding (FR-ONB-02). */
export function LanguageToggle() {
  const other: Language = useT().language === "en" ? "id" : "en";
  const apply = useApplyLanguage();
  return <Button variant="teks" lang={other} onClick={() => apply(other)}>{LANGUAGE_NAMES[other]}</Button>;
}
