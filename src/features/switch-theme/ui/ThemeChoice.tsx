"use client";

import { useSyncExternalStore } from "react";
import { ChoiceField } from "@/shared/ui";
import { readTheme, saveTheme, subscribeTheme, type Theme } from "../lib/theme";
import { useT } from "@/shared/i18n";

export const THEME_LABELS: Record<Theme, string> = { ikuti: "Ikuti HP", terang: "Terang", gelap: "Gelap" };
const OPTIONS: { value: Theme; label: string; help?: string }[] = [
  { value: "ikuti", label: THEME_LABELS.ikuti, help: "Berganti sendiri bersama mode HP" },
  { value: "terang", label: THEME_LABELS.terang },
  { value: "gelap", label: THEME_LABELS.gelap },
];

export const useTheme = () => useSyncExternalStore<Theme>(subscribeTheme, readTheme, () => "ikuti");

/** Mode tampilan di perangkat ini; langsung berlaku saat dipilih. */
export function ThemeChoice() {
  const t = useT();
  return <ChoiceField legend={t("Tampilan")} hideLegend options={OPTIONS} value={[useTheme()]} onChange={([theme]) => theme && saveTheme(theme)} />;
}
