"use client";

import { useSyncExternalStore } from "react";
import { SavedChoice } from "@/shared/ui";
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
export function ThemeChoice({ onSaved }: { onSaved: () => void }) {
  const t = useT();
  return <SavedChoice legend={t("Tampilan")} options={OPTIONS} value={useTheme()} onSave={async (theme) => { saveTheme(theme); onSaved(); }} />;
}
