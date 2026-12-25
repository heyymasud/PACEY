"use client";

import { useEffect, useRef, useState } from "react";
import { type Bike, BIKES, type Profile, type SectionData, type Sex, SEXES, type Wilayah } from "@/entities/athlete";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField, FormActions, TextField } from "@/shared/ui";
import { COMMON_ALLERGIES, DIETS, toFoodChoices, toFoodProfile, toNumber } from "../lib/food-lists";
import { BirthYearField } from "./BirthYearField";
import type { FormProps } from "./form-props";
import { OtherNeedsField } from "./OtherNeedsField";
import { WilayahField } from "./WilayahField";
import { useT } from "@/shared/i18n";

const BODY_FIELDS = ["birthYear", "weightKg", "heightCm", "sex", "wilayahCode"];

type ProfileFormProps = FormProps<Profile, SectionData["profile"]> & { /** Dibagi dua layar (onboarding); keduanya tetap dikirim sekaligus. */ isPaged?: boolean };

export function ProfileForm({ initial, submitLabel, onSave, onCancel, isPaged = false }: ProfileFormProps) {
  const t = useT();
  const [part, setPart] = useState<1 | 2>(1);
  const [missing, setMissing] = useState<string[]>([]);
  const partRef = useRef<HTMLParagraphElement>(null);
  const wasPart = useRef(part);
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
    }).catch((error: unknown) => {
      if (error instanceof Error && "fields" in error && BODY_FIELDS.some((name) => name in (error.fields as object))) setPart(1); // isian yang salah ada di bagian pertama
      throw error;
    }));
  const numberField = (name: keyof typeof numbers) => ({
    inputMode: "decimal" as const, autoComplete: "off", value: numbers[name], error: fieldError(name),
    onChange: (e: { target: { value: string } }) => setNumbers((n) => ({ ...n, [name]: e.target.value })),
  });

  useEffect(() => {
    if (wasPart.current === part) return;
    wasPart.current = part;
    if ([...(formRef.current?.querySelectorAll<HTMLElement>("[aria-invalid=true]") ?? [])].some((field) => field.offsetParent)) return; // useSubmit memindahkan fokus ke isian yang salah
    partRef.current?.focus({ preventScroll: true });
    partRef.current?.scrollIntoView({ block: "start" });
  }, [part, formRef]);

  function goToFood(event: { preventDefault(): void }) {
    event.preventDefault();
    const empty = [[t("tahun lahir"), numbers.birthYear], ["berat", numbers.weightKg], ["tinggi", numbers.heightCm], [t("jenis kelamin"), sex], ["kelurahan", wilayah]].flatMap(([name, value]) => (value ? [] : [name as string]));
    setMissing(empty);
    if (empty.length === 0) return setPart(2);
    const inputs = [...(formRef.current?.querySelectorAll<HTMLInputElement>("[data-body] input") ?? [])];
    (inputs.find((input) => (input.type === "radio" ? !sex : !input.value)) ?? inputs.at(-1))?.focus();
  }
  const isFirst = isPaged && part === 1;

  return (
    <form ref={formRef} onSubmit={isFirst ? goToFood : submit} noValidate className="flex flex-col gap-6">
      {isPaged && <p ref={partRef} tabIndex={-1} className="scroll-mt-6 type-heading outline-none">{isFirst ? t("Bagian 1 dari 2: tubuh dan tempat tinggal") : t("Bagian 2 dari 2: sepeda dan makanan")}</p>}
      <div data-body hidden={isPaged && !isFirst} className="flex flex-col gap-6">
      <div>
        <BirthYearField value={numbers.birthYear} onChange={(birthYear) => setNumbers((n) => ({ ...n, birthYear }))} error={fieldError("birthYear")} />
        <TextField label={t("Berat (kg)")} {...numberField("weightKg")} />
        <TextField label={t("Tinggi (cm)")} {...numberField("heightCm")} />
      </div>
      <ChoiceField legend={t("Jenis kelamin")} options={SEXES} value={sex ? [sex] : []} onChange={([next]) => setSex(next)} error={fieldError("sex")} />
      <WilayahField value={wilayah} onChange={setWilayah} error={fieldError("wilayahCode")} />
      </div>
      <div hidden={isFirst} className="flex flex-col gap-6">
      <ChoiceField legend={t("Sepeda yang kamu punya")} multiple options={BIKES} value={bikes} onChange={setBikes} error={fieldError("bikes")} />
      <ChoiceField legend={t("Pola makan")} multiple options={DIETS} value={food.diets} onChange={(diets) => setFood((f) => ({ ...f, diets }))} />
      <ChoiceField
        legend={t("Alergi makanan")} help={t("Yang dicentang tidak akan muncul di saran makan.")} multiple options={COMMON_ALLERGIES} value={food.allergies}
        onChange={(allergies) => setFood((f) => ({ ...f, allergies }))} error={fieldError("allergies")}
      />
      <OtherNeedsField items={food.others} draft={otherDraft} onItems={(others) => setFood((f) => ({ ...f, others }))} onDraft={setOtherDraft} error={fieldError("foodRestrictions")} />
      </div>
      {isFirst ? (
        <>
          {missing.length > 0 && <p role="alert" className="text-lg font-semibold text-danger">{t("Isi dulu: {missing}.", { missing: missing.join(", ") })}</p>}
          <Button type="submit" variant="utama">{t("Lanjut ke sepeda dan makanan")}</Button>
        </>
      ) : <FormActions submitLabel={submitLabel} pending={pending} message={message} onCancel={onCancel} />}
      {isPaged && !isFirst && <Button variant="teks" className="self-start" onClick={() => setPart(1)}>{t("Kembali ke bagian 1")}</Button>}
    </form>
  );
}
