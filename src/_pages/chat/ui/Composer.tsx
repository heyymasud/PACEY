"use client";

import { ArrowUp, LoaderCircle, X } from "lucide-react";
import type { KeyboardEvent, ReactNode, RefObject } from "react";
import { formatShortDate } from "@/entities/training-day";
import type { Quota, RideContext } from "../model/types";
import { QuotaLine } from "./QuotaLine";
import { useT } from "@/shared/i18n";

const MAX_LENGTH = 1000;

type ComposerProps = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  text: string;
  onText: (text: string) => void;
  ride: RideContext | null;
  onDetachRide: () => void;
  error: string | null;
  quota: Quota;
  busy: boolean;
  onSend: () => void;
  /** Melayang di atas kotak tulis. */
  children?: ReactNode;
};

/** Kotak tulis yang menempel di atas menu. Enter mengirim di komputer, baris baru di HP. */
export function Composer({ inputRef, text, onText, ride, onDetachRide, error, quota, busy, onSend, children }: ComposerProps) {
  const t = useT();
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || !window.matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    onSend();
  }
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSend(); }} className="bar sticky bottom-[calc(5.625rem+env(safe-area-inset-bottom))] z-5 -mx-1.5 mt-auto -mb-6 rounded-4xl p-1.5 lg:bottom-6 lg:mx-0">
      {children && <div className="pointer-events-none absolute inset-x-0 bottom-full mb-3 flex justify-center *:pointer-events-auto">{children}</div>}
      {error && <p role="alert" className="my-2 px-4 text-base text-danger">{error}</p>}
      {!(error && quota.remaining === 0) && <QuotaLine quota={quota} />}
      {ride && (
        <p className="flex items-center gap-1 px-4 text-base font-semibold">
          {t("Soal ride {shortDate}", { shortDate: formatShortDate(t, ride.date) })}
          <button type="button" onClick={onDetachRide} aria-label={t("Lepas ride ini dari obrolan")} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-field"><X aria-hidden size={20} /></button>
        </p>
      )}
      <div className="flex flex-wrap items-end justify-end gap-2">
        <textarea
          ref={inputRef} rows={1} maxLength={MAX_LENGTH} aria-label={t("Tulis ke coach")} placeholder={t("Tulis ke coach")} value={text} onChange={(event) => onText(event.target.value)} onKeyDown={onKeyDown} enterKeyHint="enter"
          className="field-box block field-sizing-content max-h-[6lh] min-h-13 min-w-[min(100%,10rem)] flex-1 resize-none !rounded-[1.625rem] px-5 py-3 text-lg text-ink placeholder:text-muted placeholder:opacity-100"
        />
        <button type="submit" aria-label={busy ? t("Mengirim…") : t("Kirim")} title={t("Kirim")} aria-disabled={busy || undefined} className="accent-fill grid size-13 shrink-0 place-items-center rounded-full transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px aria-disabled:cursor-wait">
          {busy ? <LoaderCircle aria-hidden size={24} className="motion-safe:animate-spin" /> : <ArrowUp aria-hidden size={24} strokeWidth={2.6} />}
        </button>
      </div>
    </form>
  );
}
