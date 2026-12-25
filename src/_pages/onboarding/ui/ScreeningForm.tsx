"use client";

import { useEffect, useRef, useState } from "react";
import { useSubmit } from "@/shared/lib";
import { FormActions, StatusBanner } from "@/shared/ui";
import { type ScreeningResult, submitScreening } from "../api/submit-screening";
import { QUESTIONS } from "../config/questions";
import { useT } from "@/shared/i18n";

type Answers = Record<string, boolean | undefined>;

const CHOICES = [{ label: "Ya", value: true }, { label: "Tidak", value: false }] as const;

type QuestionProps = { name: string; text: string; answer: boolean | undefined; missing: boolean; onAnswer: (answer: boolean) => void };

function Question({ name, text, answer, missing, onAnswer }: QuestionProps) {
  const t = useT();
  return (
    <fieldset role="radiogroup" aria-invalid={missing || undefined} className="min-w-0 border-rule px-5 py-4 not-first:border-t" aria-describedby={missing ? `${name}-galat` : undefined}>
      <legend className="float-left mb-3 w-full text-lg leading-snug font-medium">{t(text)}</legend>
      <div className="clear-both grid grid-cols-2 gap-3">
        {CHOICES.map(({ label, value }) => (
          <label key={label} className="key flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control font-semibold hover:underline has-checked:picked has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
            <input type="radio" name={name} checked={answer === value} onChange={() => onAnswer(value)} className="size-5 accent-mark outline-none" />
            {t(label)}
          </label>
        ))}
      </div>
      {missing && <p id={`${name}-galat`} className="mt-1 text-sm text-danger">{t("Jawab ya atau tidak.")}</p>}
    </fieldset>
  );
}

/** Kuesioner skrining (FR-ONB-06). Tanpa jawaban bawaan: tiap pertanyaan harus dijawab sendiri. */
export function ScreeningForm({ submitLabel, onDone }: { submitLabel: string; onDone: (result: ScreeningResult) => Promise<unknown> }) {
  const t = useT();
  const [answers, setAnswers] = useState<Answers>({});
  const [incompleteTries, setIncompleteTries] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const { pending, submit, message } = useSubmit(async () => {
    const complete = Object.fromEntries(QUESTIONS.flatMap(({ key }) => { const answer = answers[key]; return answer === undefined ? [] : [[key, answer]]; }));
    if (Object.keys(complete).length < QUESTIONS.length) return setIncompleteTries((n) => n + 1);
    const { result } = await submitScreening(complete);
    await onDone(result);
  });

  useEffect(() => {
    if (incompleteTries > 0) listRef.current?.querySelector<HTMLElement>("[aria-invalid=true] input")?.focus();
  }, [incompleteTries]);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <StatusBanner tone="perhatian" title={t("PACEY bukan layanan medis")}>{t("Saran di sini tidak menggantikan dokter. Kalau ragu dengan kondisimu, tanya dokter sebelum mulai latihan.")}</StatusBanner>
      <div ref={listRef} className="surface">
        {QUESTIONS.map(({ key, text }) => (
          <Question key={key} name={key} text={text} answer={answers[key]} missing={incompleteTries > 0 && answers[key] === undefined} onAnswer={(answer) => setAnswers((a) => ({ ...a, [key]: answer }))} />
        ))}
      </div>
      <FormActions submitLabel={submitLabel} pending={pending} message={message} />
    </form>
  );
}
