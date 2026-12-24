"use client";

import { X } from "lucide-react";
import { type KeyboardEvent, type RefObject } from "react";
import { formatShortDate } from "@/entities/training-day";
import { Button, LABEL_CLASS } from "@/shared/ui";
import type { RideContext } from "../model/types";

const MAX_LENGTH = 1000;

type ComposerProps = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  text: string;
  onText: (text: string) => void;
  ride: RideContext | null;
  onDetachRide: () => void;
  error: string | null;
  busy: boolean;
  /** Ada usulan yang menunggu: oranye milik Setuju (DESIGN.md: Satu Oranye). */
  isQuiet: boolean;
  onSend: () => void;
};

/** Kotak tulis yang menempel di atas menu. Enter mengirim di komputer, baris baru di HP. */
export function Composer({ inputRef, text, onText, ride, onDetachRide, error, busy, isQuiet, onSend }: ComposerProps) {
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || !window.matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    onSend();
  }
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSend(); }} className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-5 -mx-5 -mb-12 border-t border-rule bg-ground px-5 py-3 lg:bottom-0 lg:mx-0 lg:px-0">
      {error && <p role="alert" className="mb-2 text-base text-danger">{error}</p>}
      {ride && (
        <p className="mb-2 flex items-center gap-1 text-base font-semibold">
          Soal ride {formatShortDate(ride.date)}
          <button type="button" onClick={onDetachRide} aria-label="Lepas ride ini dari obrolan" className="inline-flex size-11 items-center justify-center hover:bg-field"><X aria-hidden size={20} /></button>
        </p>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-[min(100%,10rem)] flex-1 cursor-text border border-rule bg-field px-3 pt-2 pb-1 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ink">
          <span className={LABEL_CLASS}>Tulis ke coach</span>
          <textarea ref={inputRef} rows={1} maxLength={MAX_LENGTH} value={text} onChange={(event) => onText(event.target.value)} onKeyDown={onKeyDown} enterKeyHint="enter" className="block field-sizing-content max-h-[5lh] min-h-8 w-full resize-none bg-transparent text-lg text-ink outline-none" />
        </label>
        <div className="shrink-0"><Button type="submit" variant={isQuiet ? "biasa" : "utama"} pendingLabel={busy && "Mengirim…"}>Kirim</Button></div>
      </div>
    </form>
  );
}
