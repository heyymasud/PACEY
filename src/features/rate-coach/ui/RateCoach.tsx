"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useRef, useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField, TextField } from "@/shared/ui";
import { type Rating, type RatingReason, type RatingTarget, saveRating } from "../api/save-rating";
import { useT } from "@/shared/i18n";

const REASONS: { value: RatingReason; label: string }[] = [
  { value: "tidak_akurat", label: "Tidak akurat" },
  { value: "tidak_relevan", label: "Tidak relevan" },
  { value: "tidak_aman", label: "Tidak aman" },
  { value: "lainnya", label: "Lainnya" },
];
const CHOICE = "key inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base font-semibold transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px motion-reduce:hover:underline aria-pressed:picked";

/** Alasannya terbuka di bawah tombol, bisa di luar layar. */
const reveal = (form: HTMLFormElement | null) => form?.scrollIntoView({ block: "nearest" });

type FormProps = { target: RatingTarget; initial: Rating; onSaved: (rating: Rating) => void };

function ReasonForm({ target, initial, onSaved }: FormProps) {
  const t = useT();
  const [reason, setReason] = useState<RatingReason[]>(initial.reason ? [initial.reason] : []);
  const [note, setNote] = useState(initial.note ?? "");
  const { pending, submit, message } = useSubmit(async () => onSaved(await saveRating(target, { value: "down", reason: reason[0] ?? null, note: note.trim() || null })));
  return (
    <form ref={reveal} onSubmit={submit} className="mt-3 flex scroll-mb-56 flex-col items-start gap-4">
      <div className="w-full"><ChoiceField legend={t("Kenapa? (boleh dilewati)")} options={REASONS} value={reason} onChange={setReason} /></div>
      <div className="w-full"><TextField label={t("Catatan (boleh dilewati)")} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} /></div>
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button type="submit" pendingLabel={pending && t("Menyimpan…")}>{t("Simpan alasan")}</Button>
    </form>
  );
}

/** 👍/👎 untuk ulasan ride dan jawaban coach (FR-QLT-01): tersimpan saat diketuk, alasannya opsional. */
export function RateCoach({ saved, onStart, onSaved, ...target }: RatingTarget & { saved: Rating | null; onStart?: () => void; onSaved?: (rating: Rating) => void }) {
  const t = useT();
  const [rating, setRating] = useState(saved);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<{ text: string; failed: boolean } | null>(null);

  const downRef = useRef<HTMLButtonElement>(null);
  /** Hanya jawaban ketukan terakhir yang boleh mengubah layar. */
  const taps = useRef(0);

  async function choose(value: Rating["value"]) {
    const previous = rating;
    onStart?.();
    if (previous?.value === value) return setOpen(value === "down" && !open);
    const tap = ++taps.current;
    const next = { value, reason: null, note: null };
    setRating(next);
    setOpen(value === "down");
    setResult(null);
    try {
      await saveRating(target, next);
      if (tap !== taps.current) return;
      setResult({ text: t("Tercatat. Terima kasih."), failed: false });
      onSaved?.(next);
    } catch (error) {
      if (tap !== taps.current) return;
      setRating(previous);
      setOpen(false);
      setResult({ text: error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), failed: true });
    }
  }

  return (
    <div className="w-full min-w-0">
      <div role="group" aria-label={t("Nilai jawaban ini")} className="flex flex-wrap gap-2.5">
        <button type="button" aria-pressed={rating?.value === "up"} onClick={() => choose("up")} className={CHOICE}><ThumbsUp aria-hidden size={18} />{t("Membantu")}</button>
        <button ref={downRef} type="button" aria-expanded={open} aria-pressed={rating?.value === "down"} onClick={() => choose("down")} className={CHOICE}><ThumbsDown aria-hidden size={18} />{t("Tidak")}</button>
      </div>
      {open && rating && <ReasonForm target={target} initial={rating} onSaved={(next) => { setRating(next); onSaved?.(next); setOpen(false); downRef.current?.focus(); setResult({ text: t("Alasanmu tercatat. Terima kasih."), failed: false }); }} />}
      <p role="status" className={result ? `text-base ${result.failed ? "text-danger" : "text-muted"}` : "sr-only"}>{result?.text}</p>
    </div>
  );
}
