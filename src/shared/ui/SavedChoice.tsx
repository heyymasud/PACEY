"use client";

import { useRef, useState } from "react";
import { useSubmit } from "../lib";
import { ChoiceField } from "./ChoiceField";

type SavedChoiceProps<V extends string> = { legend: string; options: { value: V; label: string; help?: string }[]; value: V; /** Selesai setelah nilai barunya terbaca lagi. */ onSave: (value: V) => Promise<unknown> };

/** Radio yang tersimpan saat dipilih. Gagal menyimpan: pilihannya kembali ke yang tersimpan. */
export function SavedChoice<V extends string>({ legend, options, value, onSave }: SavedChoiceProps<V>) {
  const [picked, setPicked] = useState<V | null>(null);
  const latest = useRef(value);
  const { submit, message } = useSubmit(async () => {
    const chosen = latest.current;
    try {
      await onSave(chosen);
    } finally {
      if (latest.current === chosen) setPicked(null);
    }
  });
  return (
    <div className="flex flex-col gap-3">
      <ChoiceField legend={legend} hideLegend options={options} value={[picked ?? value]} onChange={([next]) => { if (!next) return; latest.current = next; setPicked(next); void submit(); }} />
      {message && <p role="alert" className="text-danger">{message}</p>}
    </div>
  );
}
