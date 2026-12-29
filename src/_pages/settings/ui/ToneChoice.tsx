"use client";

import { saveSection, type Tone } from "@/entities/athlete";
import { useT } from "@/shared/i18n";
import { SavedChoice } from "@/shared/ui";

export const TONE_LABELS: Record<Tone, string> = { santai: "Santai§nada", formal: "Formal", tegas: "Tegas" };
const OPTIONS: { value: Tone; label: string; help: string }[] = [
  { value: "santai", label: TONE_LABELS.santai, help: "“Hari ini santai dulu ya, badanmu butuh pulih.”" },
  { value: "formal", label: TONE_LABELS.formal, help: "“Hari ini sebaiknya bersepeda santai karena tubuh Anda perlu pulih.”" },
  { value: "tegas", label: TONE_LABELS.tegas, help: "“Hari ini santai. Badanmu butuh pulih.”" },
];

/** Nada jawaban coach di obrolan (FR-CHT-08). */
export function ToneChoice({ tone, onSaved }: { tone: Tone; onSaved: () => Promise<unknown> }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-4">
      <p className="text-base text-muted">{t("Berlaku di obrolan dan penjelasan program. Hanya gaya bahasanya yang berubah; saran dan batas amannya sama. Ulasan ride memakai satu gaya.")}</p>
      <SavedChoice legend={t("Nada coach")} options={OPTIONS} value={tone} onSave={async (next) => { await saveSection("tone", { tone: next }); await onSaved(); }} />
    </div>
  );
}
