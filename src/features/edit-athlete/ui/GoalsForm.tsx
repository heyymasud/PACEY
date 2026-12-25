"use client";

import { useState } from "react";
import { type Goal, type Goals, GOALS, type SectionData } from "@/entities/athlete";
import { useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions } from "@/shared/ui";
import type { FormProps } from "./form-props";
import { useT } from "@/shared/i18n";

const NONE = "tidak_ada";

export function GoalsForm({ initial, submitLabel, onSave, onCancel }: FormProps<Goals, SectionData["goals"]>) {
  const t = useT();
  const [primary, setPrimary] = useState<Goal | undefined>(initial?.primary);
  const [secondary, setSecondary] = useState<Goal | null>(initial?.secondary ?? null);
  const { formRef, pending, submit, fieldError, message } = useSubmit(() => onSave({ primary, secondary }));
  const others = GOALS.filter((goal) => goal.value !== primary).map(({ value, label }) => ({ value, label }));
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6">
      <ChoiceField
        legend={t("Target utama")} options={GOALS} value={primary ? [primary] : []} error={fieldError("primary")}
        onChange={([next]) => {
          setPrimary(next);
          if (next === secondary) setSecondary(null);
        }}
      />
      <ChoiceField
        legend={t("Target kedua (boleh tidak ada)")} options={[{ value: NONE, label: t("Tidak ada") }, ...others]} value={[secondary ?? NONE]} error={fieldError("secondary")}
        onChange={([next]) => setSecondary(next === undefined || next === NONE ? null : next)}
      />
      <FormActions submitLabel={submitLabel} pending={pending} message={message} onCancel={onCancel} />
    </form>
  );
}
