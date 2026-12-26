"use client";

import { Languages } from "lucide-react";
import { type Language, useT } from "@/shared/i18n";
import { useApplyLanguage } from "../model/use-apply-language";

/** Nama bahasa ditulis dalam bahasanya sendiri, jadi tidak diterjemahkan. */
export const LANGUAGE_NAMES: Record<Language, string> = { id: "Bahasa Indonesia", en: "English" };
export const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [{ value: "id", label: LANGUAGE_NAMES.id }, { value: "en", label: LANGUAGE_NAMES.en }];

/** Satu tombol ke bahasa yang satunya, untuk layar sebelum onboarding (FR-ONB-02). */
export function LanguageToggle() {
  const other: Language = useT().language === "en" ? "id" : "en";
  const apply = useApplyLanguage();
  const code = other.toUpperCase();
  return (
    <button type="button" lang={other} aria-label={`${code}, ${LANGUAGE_NAMES[other]}`} title={LANGUAGE_NAMES[other]} onClick={() => apply(other)} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-ink/7 px-4 text-sm font-bold transition-colors hover:bg-ink/12 active:bg-ink/18">
      <Languages aria-hidden size={18} strokeWidth={2.2} />{code}
    </button>
  );
}
