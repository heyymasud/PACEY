"use client";

import { useAction } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { resumeProgram } from "../api/pause-api";
import { useT } from "@/shared/i18n";

/** Lanjutkan program: sisa minggu disusun ulang dengan beban lebih ringan (BR-PRG-08). */
export function ResumeButton({ onResumed }: { onResumed: () => Promise<unknown> }) {
  const t = useT();
  const { pending, run } = useAction(async () => {
    await resumeProgram();
    await onResumed();
  });
  return <Button onClick={() => run()} pendingLabel={pending && t("Melanjutkan…")}>{t("Lanjutkan program")}</Button>;
}
