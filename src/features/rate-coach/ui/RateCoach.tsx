"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useRef, useState } from "react";
import { showToast, useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions, Sheet, TextField } from "@/shared/ui";
import { type Rating, type RatingReason, type RatingTarget, saveRating } from "../api/save-rating";
import { useT } from "@/shared/i18n";

const REASONS: { value: RatingReason; label: string }[] = [
  { value: "tidak_akurat", label: "Tidak akurat" },
  { value: "tidak_relevan", label: "Tidak relevan" },
  { value: "tidak_aman", label: "Tidak aman" },
  { value: "lainnya", label: "Lainnya" },
];
const CHOICE = "key inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base font-semibold transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px motion-reduce:hover:underline aria-pressed:picked";

type FormProps = { target: RatingTarget; initial: Rating; onSaved: (rating: Rating) => void };

function ReasonForm({ target, initial, onSaved }: FormProps) {
  const t = useT();
  const [reason, setReason] = useState<RatingReason[]>(initial.reason ? [initial.reason] : []);
  const [note, setNote] = useState(initial.note ?? "");
  const { pending, submit, message } = useSubmit(async () => onSaved(await saveRating(target, { value: "down", reason: reason[0] ?? null, note: note.trim() || null })));
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <ChoiceField legend={t("Kenapa? (boleh dilewati)")} hideLegend options={REASONS} value={reason} onChange={setReason} />
      <TextField label={t("Catatan (boleh dilewati)")} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} />
      <FormActions submitLabel={t("Simpan alasan")} pending={pending} message={message} />
    </form>
  );
}

/** 👍/👎 untuk ulasan ride dan jawaban coach (FR-QLT-01): tersimpan saat diketuk, alasannya opsional, di lembar. */
export function RateCoach({ saved, isCompact = false, onStart, onSaved, ...target }: RatingTarget & { saved: Rating | null; /** Dua ikon tanpa tulisan, untuk jawaban lama. */ isCompact?: boolean; onStart?: () => void; onSaved?: (rating: Rating) => void }) {
  const t = useT();
  const [rating, setRating] = useState(saved);
  const [open, setOpen] = useState(false);

  /** Hanya jawaban ketukan terakhir yang boleh mengubah layar. */
  const taps = useRef(0);

  async function choose(value: Rating["value"]) {
    const previous = rating;
    onStart?.();
    if (previous?.value === value) return setOpen(value === "down");
    const tap = ++taps.current;
    const next = { value, reason: null, note: null };
    setRating(next);
    setOpen(value === "down");
    try {
      await saveRating(target, next);
      if (tap !== taps.current) return;
      if (value === "up") showToast(t("Tercatat. Terima kasih.")); // "Tidak" langsung membuka lembar alasannya
      onSaved?.(next);
    } catch (error) {
      if (tap !== taps.current) return;
      setRating(previous);
      setOpen(false);
      showToast(error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), { tone: "gagal", action: { label: t("Coba lagi"), onAction: () => void choose(value) } });
    }
  }

  const choices = [
    { value: "up", icon: ThumbsUp, label: t("Membantu") },
    { value: "down", icon: ThumbsDown, label: t("Tidak") },
  ] as const;
  return (
    <>
      <div role="group" aria-label={t("Nilai jawaban ini")} className={`flex flex-wrap ${isCompact ? "-ml-3" : "gap-2.5"}`}>
        {choices.map(({ value, icon: Icon, label }) => {
          const isChosen = rating?.value === value;
          return (
            <button key={value} type="button" aria-label={isCompact ? label : undefined} title={isCompact ? label : undefined} aria-pressed={isChosen} aria-haspopup={value === "down" ? "dialog" : undefined} onClick={() => choose(value)} className={isCompact ? `grid size-11 place-items-center rounded-full hover:bg-ink/5 ${isChosen ? "text-mark" : "text-muted"}` : CHOICE}>
              <Icon aria-hidden size={18} fill={isCompact && isChosen ? "currentColor" : "none"} />{!isCompact && label}
            </button>
          );
        })}
      </div>
      <Sheet open={open && rating !== null} onClose={() => setOpen(false)} isForm title={t("Apa yang kurang?")} subtitle={t("Nilaimu sudah tercatat. Alasannya boleh dilewati.")}>
        {rating && <ReasonForm target={target} initial={rating} onSaved={(next) => { setRating(next); onSaved?.(next); setOpen(false); showToast(t("Alasanmu tercatat. Terima kasih.")); }} />}
      </Sheet>
    </>
  );
}
