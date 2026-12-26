"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";
import { useSubmit } from "../lib";
import { useT } from "../i18n";

type SavedChoiceProps<V extends string> = { legend: string; options: readonly { value: V; label: string; help?: string }[]; value: V; /** Selesai setelah nilai barunya terbaca lagi. */ onSave: (value: V) => Promise<unknown> };

/** Pilihan yang tersimpan saat ditekan, biasanya di dalam lembar yang lalu menutup. Tombol, bukan radio: panah keyboard tidak boleh menyimpan setiap pilihan yang dilewatinya. */
export function SavedChoice<V extends string>({ legend, options, value, onSave }: SavedChoiceProps<V>) {
  const t = useT();
  const [saving, setSaving] = useState<V | null>(null);
  const latest = useRef(value);
  const { submit, message } = useSubmit(() => onSave(latest.current).finally(() => setSaving(null)));
  function choose(next: V) {
    if (saving !== null) return;
    latest.current = next;
    setSaving(next);
    void submit();
  }
  return (
    <div role="group" aria-label={legend} className="flex flex-col gap-3">
      {options.map((option) => {
        const isPicked = option.value === (saving ?? value);
        return (
          <button key={option.value} type="button" aria-pressed={isPicked} aria-disabled={saving !== null || undefined} onClick={() => choose(option.value)} className="key flex min-h-14 items-center gap-3 rounded-control px-4 py-2.5 text-left transition-transform aria-pressed:picked aria-disabled:cursor-wait motion-safe:not-aria-disabled:hover:-translate-y-0.5 motion-safe:not-aria-disabled:active:translate-y-px motion-reduce:hover:underline forced-colors:aria-pressed:outline-4">
            <span className="min-w-0 flex-1 wrap-anywhere">
              <span className="block text-base leading-snug font-semibold">{t(option.label)}</span>
              {option.help && <span className="mt-0.5 block text-sm text-muted">{t(option.help)}</span>}
            </span>
            {isPicked && (saving === null ? <Check aria-hidden size={22} strokeWidth={2.6} className="shrink-0" /> : <LoaderCircle aria-hidden size={22} strokeWidth={2.6} className="shrink-0 motion-safe:animate-spin" />)}
          </button>
        );
      })}
      {message && <p role="alert" className="text-danger">{message}</p>}
    </div>
  );
}
