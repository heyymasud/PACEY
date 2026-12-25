"use client";

import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";
import { useT } from "../i18n";

/** Isi layar gagal dimuat: pesan dan jalan mencoba lagi. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const t = useT();
  return <StatusBanner tone="galat" title={t("Belum bisa dibuka")} action={<Button onClick={onRetry}>{t("Coba lagi")}</Button>}>{t(message)}</StatusBanner>;
}
