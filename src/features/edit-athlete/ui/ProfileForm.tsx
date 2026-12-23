"use client";

import { useState } from "react";
import { type Bike, BIKES, type Profile, type SectionData, type Sex, SEXES, type Wilayah } from "@/entities/athlete";
import { useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions, TextField } from "@/shared/ui";
import { COMMON_ALLERGIES, DIETS, toFoodChoices, toFoodProfile, toNumber } from "../lib/food-lists";
import { BirthYearField } from "./BirthYearField";
import type { FormProps } from "./form-props";
import { OtherNeedsField } from "./OtherNeedsField";
import { WilayahField } from "./WilayahField";

export function ProfileForm({ initial, submitLabel, onSave, onCancel }: FormProps<Profile, SectionData["profile"]>) {
  const [numbers, setNumbers] = useState({ birthYear: String(initial?.birthYear ?? ""), weightKg: String(initial?.weightKg ?? ""), heightCm: String(initial?.heightCm ?? "") });
  const [sex, setSex] = useState<Sex | undefined>(initial?.sex);
  const [wilayah, setWilayah] = useState<Wilayah | null>(initial?.wilayah ?? null);
  const [bikes, setBikes] = useState<Bike[]>(initial?.bikes ?? []);
  const [food, setFood] = useState(() => toFoodChoices(initial ?? { vegetarian: false, allergies: [], foodRestrictions: [] }));
  const [otherDraft, setOtherDraft] = useState("");

  const { formRef, pending, submit, fieldError, message } = useSubmit(() =>
    onSave({
      birthYear: toNumber(numbers.birthYear), weightKg: toNumber(numbers.weightKg), heightCm: toNumber(numbers.heightCm),
      sex, wilayahCode: wilayah?.code, bikes, ...toFoodProfile(food, otherDraft),
    }));
  const numberField = (name: keyof typeof numbers) => ({
    inputMode: "decimal" as const, autoComplete: "off", value: numbers[name], error: fieldError(name),
    onChange: (e: { target: { value: string } }) => setNumbers((n) => ({ ...n, [name]: e.target.value })),
  });

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6">
      <div>
        <BirthYearField value={numbers.birthYear} onChange={(birthYear) => setNumbers((n) => ({ ...n, birthYear }))} error={fieldError("birthYear")} />
        <TextField label="Berat (kg)" {...numberField("weightKg")} />
        <TextField label="Tinggi (cm)" {...numberField("heightCm")} />
      </div>
      <ChoiceField legend="Jenis kelamin" options={SEXES} value={sex ? [sex] : []} onChange={([next]) => setSex(next)} error={fieldError("sex")} />
      <WilayahField value={wilayah} onChange={setWilayah} error={fieldError("wilayahCode")} />
      <ChoiceField legend="Sepeda yang kamu punya" multiple options={BIKES} value={bikes} onChange={setBikes} error={fieldError("bikes")} />
      <ChoiceField legend="Pola makan" multiple options={DIETS} value={food.diets} onChange={(diets) => setFood((f) => ({ ...f, diets }))} />
      <ChoiceField
        legend="Alergi makanan" help="Yang dicentang tidak akan muncul di saran makan." multiple options={COMMON_ALLERGIES} value={food.allergies}
        onChange={(allergies) => setFood((f) => ({ ...f, allergies }))} error={fieldError("allergies")}
      />
      <OtherNeedsField items={food.others} draft={otherDraft} onItems={(others) => setFood((f) => ({ ...f, others }))} onDraft={setOtherDraft} error={fieldError("foodRestrictions")} />
      <FormActions submitLabel={submitLabel} pending={pending} message={message} onCancel={onCancel} />
    </form>
  );
}
