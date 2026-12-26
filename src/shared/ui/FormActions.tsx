"use client";

import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";
import { useT } from "../i18n";

type FormActionsProps = { submitLabel: string; pendingLabel?: string; /** Kepala pesan galat. */ failTitle?: string; pending: boolean; message: string | null; onCancel?: () => void };

/** Kaki formulir: galat umum tepat di atas tombol kirim, lalu batal bila ada. Di dalam lembar kakinya menempel di dasar, jadi tombol simpannya selalu terlihat. */
export function FormActions({ submitLabel, pendingLabel, failTitle, pending, message, onCancel }: FormActionsProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-4 in-[dialog]:sheet-foot">
      {message && <StatusBanner tone="galat" title={failTitle ?? t("Belum tersimpan")}>{message}</StatusBanner>}
      <Button type="submit" variant="utama" pendingLabel={pending && (pendingLabel ?? t("Menyimpan…"))}>{submitLabel}</Button>
      {onCancel && <Button onClick={onCancel} disabled={pending}>{t("Batal")}</Button>}
    </div>
  );
}
