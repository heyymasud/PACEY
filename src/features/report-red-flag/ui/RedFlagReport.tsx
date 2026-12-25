"use client";

import { useState } from "react";
import { Button } from "@/shared/ui";
import { RedFlagForm } from "./RedFlagForm";
import { RedFlagPanel } from "./RedFlagPanel";
import { useT } from "@/shared/i18n";

/** Lapor gejala darurat tanpa mengetik, terbuka di tempat (BR-SAF-03). `onReported` memuat ulang layarnya. */
export function RedFlagReport({ onReported }: { onReported: () => Promise<unknown> }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [isReported, setReported] = useState(false);
  async function finish() {
    setReported(true); // tampil tanpa menunggu layar dimuat ulang
    await onReported();
  }
  if (isReported) return <RedFlagPanel takesFocus />;
  return (
    <div>
      <Button onClick={() => setOpen(!open)} aria-expanded={open}>{t("Lapor gejala darurat")}</Button>
      {open && <RedFlagForm onReported={finish} />}
    </div>
  );
}
