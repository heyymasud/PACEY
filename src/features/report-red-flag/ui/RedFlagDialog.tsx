"use client";

import { HeartPulse } from "lucide-react";
import { useState } from "react";
import { Button, Sheet } from "@/shared/ui";
import { RedFlagForm } from "./RedFlagForm";
import { useT } from "@/shared/i18n";

/** Lapor gejala darurat tanpa mengetik (BR-SAF-03), di lembar, jadi posisi baca tidak hilang. `isCompact`: tombol pendek untuk kepala Coach. `onReported` harus mengganti layar dengan RedFlagPanel. */
export function RedFlagDialog({ onReported, isCompact = false }: { onReported: () => Promise<unknown>; isCompact?: boolean }) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  async function finish() {
    setIsOpen(false);
    await onReported();
  }
  return (
    <>
      {isCompact ? (
        <button type="button" aria-haspopup="dialog" onClick={() => setIsOpen(true)} className="key inline-flex min-h-12 items-center shrink-0 gap-1.5 rounded-full px-3 text-sm font-semibold hover:underline">
          <HeartPulse aria-hidden size={18} className="hidden shrink-0 text-danger min-[12.5rem]:block" /><span><span className="sr-only">{t("Lapor gejala")}{" "}</span>{t("Darurat")}</span>
        </button>
      ) : <Button aria-haspopup="dialog" onClick={() => setIsOpen(true)}><HeartPulse aria-hidden size={20} className="mr-2 inline align-[-.2em] text-danger" />{t("Lapor gejala darurat")}</Button>}
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} isForm title={t("Lapor gejala darurat")}><RedFlagForm onReported={finish} /></Sheet>
    </>
  );
}
