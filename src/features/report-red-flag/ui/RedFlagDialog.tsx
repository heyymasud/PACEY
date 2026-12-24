"use client";

import { HeartPulse } from "lucide-react";
import { useId, useRef } from "react";
import { Button } from "@/shared/ui";
import { RedFlagForm } from "./RedFlagForm";

/** Tombol pendek untuk baris lengket; formulirnya membuka di atas layar, jadi posisi baca tidak hilang. `onReported` harus mengganti layar dengan RedFlagPanel. */
export function RedFlagDialog({ onReported }: { onReported: () => Promise<unknown> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  /** Ditutup saat masih mengirim: laporan yang gagal tidak boleh dikira terkirim. */
  const reopen = () => { if (!ref.current?.open) ref.current?.showModal(); };
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="key inline-flex min-h-12 items-center shrink-0 gap-1.5 rounded-full px-3 text-sm font-semibold hover:underline">
        <HeartPulse aria-hidden size={18} className="hidden shrink-0 text-danger min-[12.5rem]:block" /><span><span className="sr-only">Lapor gejala </span>Darurat</span>
      </button>
      <dialog ref={ref} aria-labelledby={titleId} className="surface m-auto max-h-[90dvh] w-[min(100%-1.5rem,36rem)] overflow-y-auto overscroll-contain p-5 text-ink backdrop:bg-ground/80">
        <h2 id={titleId} className="type-heading">Lapor gejala darurat</h2>
        <RedFlagForm onReported={onReported} onFailed={reopen} />
        <div className="mt-2"><Button variant="teks" onClick={() => ref.current?.close()}>Tutup, aku tidak merasakannya</Button></div>
      </dialog>
    </>
  );
}
