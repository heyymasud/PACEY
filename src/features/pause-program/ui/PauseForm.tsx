"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField } from "@/shared/ui";
import { type PauseReason, pauseProgram } from "../api/pause-api";
import { useT } from "@/shared/i18n";

const REASONS: { value: PauseReason; label: string }[] = [{ value: "sakit", label: "Sakit" }, { value: "cedera", label: "Cedera" }, { value: "lainnya", label: "Alasan lain" }];

/** Mulai jeda (FR-PRG-09). */
export function PauseForm({ onPaused }: { onPaused: () => Promise<unknown> }) {
  const t = useT();
  const [reason, setReason] = useState<PauseReason[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    const [picked] = reason;
    if (!picked) throw new Error(t("Pilih alasannya dulu."));
    await pauseProgram(picked);
    await onPaused();
  });
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-4">
      <p className="max-w-prose text-lg">{t("Semua sesi mulai hari ini dibatalkan. Saat kamu lanjut, minggu pertama dibuat lebih ringan.")}</p>
      <div className="w-full"><ChoiceField legend={t("Kenapa dijeda?")} options={REASONS} value={reason} onChange={setReason} /></div>
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button type="submit" pendingLabel={pending && t("Menjeda…")}>{t("Jeda program")}</Button>
    </form>
  );
}
