"use client";

import { ConfirmDialog } from "@/shared/ui";
import { resumeProgram } from "../api/pause-api";
import { useT } from "@/shared/i18n";

/** Lanjutkan program dari baris Pengaturan: satu ketukan di daftar tidak boleh langsung menyusun ulang minggu. */
export function ResumeDialog({ open, onClose, onResumed }: { open: boolean; onClose: () => void; onResumed: () => Promise<unknown> }) {
  const t = useT();
  return (
    <ConfirmDialog open={open} onClose={onClose} onConfirm={async () => { await resumeProgram(); await onResumed(); }} title={t("Lanjutkan program?")} confirmLabel={t("Lanjutkan program")} pendingLabel={t("Melanjutkan…")}>
      <p>{t("Sisa minggu ini disusun ulang, dan minggu pertama dibuat lebih ringan.")}</p>
    </ConfirmDialog>
  );
}
