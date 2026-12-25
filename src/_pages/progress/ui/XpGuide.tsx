"use client";

import { type Gender, type Progress, saveProgressChoice } from "@/entities/progress";
import { useT } from "@/shared/i18n";
import { Disclosure, SavedChoice } from "@/shared/ui";

const ROWS: { key: keyof Progress["values"]; label: string }[] = [
  { key: "sesuai", label: "Sesi sesuai rencana" },
  { key: "sebagian", label: "Sesi sebagian sesuai" },
  { key: "belum_sesuai", label: "Sesi belum sesuai" },
  { key: "minggu_penuh", label: "Semua sesi seminggu dijalani" },
  { key: "misi", label: "Satu misi selesai" },
  { key: "lencana", label: "Lencana baru" },
  { key: "istirahat", label: "Hari istirahat tanpa ride berat" },
  { key: "ride_bebas", label: "Ride bebas, sekali sehari" },
  { key: "checkin", label: "Check-in pagi" },
];
const GENDERS: { value: Gender; label: string }[] = [{ value: "pria", label: "Pria" }, { value: "wanita", label: "Wanita" }];

/** Tabel XP (BR-GAM-01) dan pilihan avatar (FR-GAM-02). */
export function XpGuide({ values, gender, onSaved }: Pick<Progress, "values" | "gender"> & { onSaved: () => Promise<unknown> }) {
  const t = useT();
  return (
    <section aria-label={t("Pengaturan progres")} className="surface px-5 pb-4 [&>details:first-child]:mt-0 [&>details:first-child]:border-t-0 [&>details:not(:last-child)]:mb-0 [&>details:not(:first-child)]:mt-0">
      <Disclosure label={t("Cara XP dihitung")}>
        <dl>
          {ROWS.map(({ key, label }) => (
            <div key={key} className="flex justify-between gap-4 border-rule py-2 text-lg not-first:border-t"><dt className="min-w-0">{t(label)}</dt><dd className="shrink-0 font-semibold">{t("{xp} XP", { xp: values[key] })}</dd></div>
          ))}
        </dl>
        <p className="mt-3 max-w-prose text-base text-muted">{t("XP dihitung dari data ride-mu dan ikut berubah bila datanya diperbaiki. Tier yang sudah kamu capai tidak pernah turun.")}</p>
      </Disclosure>
      <Disclosure label={t("Ubah avatar")}>
        <SavedChoice legend={t("Avatar")} options={GENDERS} value={gender} onSave={(next) => saveProgressChoice({ gender: next }).then(onSaved)} />
      </Disclosure>
    </section>
  );
}
