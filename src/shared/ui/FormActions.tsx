"use client";

import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";
import { useT } from "../i18n";

type FormActionsProps = { submitLabel: string; pending: boolean; message: string | null; onCancel?: () => void };

/** Kaki formulir: galat umum tepat di atas tombol kirim, lalu batal bila ada. */
export function FormActions({ submitLabel, pending, message, onCancel }: FormActionsProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-4">
      {message && <StatusBanner tone="galat" title={t("Belum tersimpan")}>{message}</StatusBanner>}
      <Button type="submit" variant="utama" pendingLabel={pending && t("Menyimpan…")}>{submitLabel}</Button>
      {onCancel && <Button onClick={onCancel} disabled={pending}>{t("Batal")}</Button>}
    </div>
  );
}
