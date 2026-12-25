"use client";

import { useState } from "react";
import { addFuelItem, type FuelItem } from "@/entities/fuel-item";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField, StatusBanner, TextField } from "@/shared/ui";
import { KINDS } from "../config/kinds";
import { parseGrams } from "../lib/item-options";
import { needText } from "../lib/need-text";
import { useT } from "@/shared/i18n";

const EMPTY = { name: "", portionDesc: "", carb: "" };
const CHECKED = "dicek";

/** Item sendiri dari label (FR-FUE-05). Tanpa pengecekan label, item tidak pernah dipakai untuk pengguna dengan pantangan (BR-FUE-05). */
export function AddItemForm({ needs, onAdded }: { needs: string[]; onAdded: () => Promise<unknown> }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [kind, setKind] = useState<FuelItem["kind"][]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [added, setAdded] = useState("");
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    setAdded("");
    await addFuelItem({ name: draft.name, kind: kind[0], portionDesc: draft.portionDesc, carbGPerPortion: parseGrams(draft.carb), checkedFor: checked.length > 0 ? needs : [] });
    setDraft(EMPTY);
    setKind([]);
    setChecked([]);
    setAdded(needs.length > 0 && checked.length === 0 ? t("{trim} tersimpan di Disembunyikan sampai labelnya kamu cek.", { trim: draft.name.trim() }) : t("{trim} masuk stok.", { trim: draft.name.trim() }));
    await onAdded();
  });
  const field = (name: keyof typeof EMPTY) => ({ value: draft[name], onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [name]: event.target.value }), autoComplete: "off" });

  return (
    <section className="flex flex-col items-start gap-4">
      <h2 className="type-heading">{t("Tidak ada di daftar?")}</h2>
      <Button onClick={() => setOpen(!open)} aria-expanded={open}>{open ? t("Tutup") : t("Tambah item sendiri")}</Button>
      <p role="status" className="text-base font-semibold empty:hidden">{added}</p>
      {open && (
        <form ref={formRef} onSubmit={submit} noValidate className="flex w-full flex-col gap-4">
          {message && <StatusBanner tone="galat" title={t("Belum tersimpan")}>{message}</StatusBanner>}
          <div>
            <TextField label={t("Nama")} maxLength={60} error={fieldError("name")} {...field("name")} />
            <TextField label={t("Ukuran satu porsi")} maxLength={60} help={t("Contoh: 1 saset (40 g)")} error={fieldError("portionDesc")} {...field("portionDesc")} />
            <TextField label={t("Karbohidrat per porsi (gram)")} inputMode="decimal" help={t("Lihat “Karbohidrat total” di label.")} error={fieldError("carbGPerPortion")} {...field("carb")} />
          </div>
          <ChoiceField legend={t("Masuk kelompok mana?")} options={KINDS} value={kind} onChange={setKind} error={fieldError("kind")} />
          {needs.length > 0 && (
            <ChoiceField legend={t("Cek label")} multiple value={checked} onChange={setChecked} options={[{ value: CHECKED, label: t("Sesuai alergi dan pantanganku: {needText}", { needText: needText(t, needs) }), help: t("Centang hanya setelah membaca bahan dan alergennya. Tanpa centang, item ini tidak dipakai di rencana.") }]} />
          )}
          <Button type="submit" variant="utama" pendingLabel={pending && t("Menyimpan…")}>{t("Tambah ke stok")}</Button>
        </form>
      )}
    </section>
  );
}
