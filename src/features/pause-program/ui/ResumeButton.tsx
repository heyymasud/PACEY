"use client";

import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { resumeProgram } from "../api/pause-api";
import { useT } from "@/shared/i18n";

/** Lanjutkan program: sisa minggu disusun ulang dengan beban lebih ringan (BR-PRG-08). */
export function ResumeButton({ onResumed }: { onResumed: () => Promise<unknown> }) {
  const t = useT();
  const { pending, submit, message } = useSubmit(async () => {
    await resumeProgram();
    await onResumed();
  });
  return (
    <div className="flex flex-col items-start gap-3">
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button onClick={submit} pendingLabel={pending && t("Melanjutkan…")}>{t("Lanjutkan program")}</Button>
    </div>
  );
}
