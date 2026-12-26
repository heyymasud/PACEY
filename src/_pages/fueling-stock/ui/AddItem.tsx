"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { addFuelItem, type FuelItem } from "@/entities/fuel-item";
import { showToast, useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions, ListGroup, ListRow, Sheet, TextField } from "@/shared/ui";
import { KINDS } from "../config/kinds";
import { parseGrams } from "../lib/item-options";
import { needText } from "../lib/need-text";
import { useT } from "@/shared/i18n";

const EMPTY = { name: "", portionDesc: "", carb: "" };
const CHECKED = "dicek";

type AddItemProps = { needs: string[]; onAdded: () => Promise<unknown> };

function AddItemForm({ needs, onAdded, onDone }: AddItemProps & { onDone: () => void }) {
  const t = useT();
  const [draft, setDraft] = useState(EMPTY);
  const [kind, setKind] = useState<FuelItem["kind"][]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    await addFuelItem({ name: draft.name, kind: kind[0], portionDesc: draft.portionDesc, carbGPerPortion: parseGrams(draft.carb), checkedFor: checked.length > 0 ? needs : [] });
    onDone();
    const name = draft.name.trim();
    if (needs.length > 0 && checked.length === 0) showToast(t("{name} tersimpan di Disembunyikan sampai labelnya kamu cek.", { name }), { tone: "info" });
    else showToast(t("{name} masuk stok.", { name }));
    await onAdded();
  });
  const field = (name: keyof typeof EMPTY) => ({ value: draft[name], onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [name]: event.target.value }), autoComplete: "off" });
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div>
        <TextField label={t("Nama")} maxLength={60} error={fieldError("name")} {...field("name")} />
        <TextField label={t("Ukuran satu porsi")} maxLength={60} help={t("Contoh: 1 saset (40 g)")} error={fieldError("portionDesc")} {...field("portionDesc")} />
        <TextField label={t("Karbohidrat per porsi (gram)")} inputMode="decimal" help={t("Lihat “Karbohidrat total” di label.")} error={fieldError("carbGPerPortion")} {...field("carb")} />
      </div>
      <ChoiceField legend={t("Masuk kelompok mana?")} options={KINDS} value={kind} onChange={setKind} error={fieldError("kind")} />
      {needs.length > 0 && (
        <ChoiceField legend={t("Cek label")} multiple value={checked} onChange={setChecked} options={[{ value: CHECKED, label: t("Sesuai alergi dan pantanganku: {needText}", { needText: needText(t, needs) }), help: t("Centang hanya setelah membaca bahan dan alergennya. Tanpa centang, item ini tidak dipakai di rencana.") }]} />
      )}
      <FormActions submitLabel={t("Tambah ke stok")} pending={pending} message={message} />
    </form>
  );
}

/** Item sendiri dari label (FR-FUE-05). Tanpa pengecekan label, item tidak pernah dipakai untuk pengguna dengan pantangan (BR-FUE-05). */
export function AddItem(props: AddItemProps) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <ListGroup title={t("Tidak ada di daftar?")}><ListRow icon={Plus} label={t("Tambah item sendiri")} detail={t("Isi dari label produknya")} onClick={() => setIsOpen(true)} /></ListGroup>
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} isForm title={t("Tambah item sendiri")}><AddItemForm {...props} onDone={() => setIsOpen(false)} /></Sheet>
    </>
  );
}
