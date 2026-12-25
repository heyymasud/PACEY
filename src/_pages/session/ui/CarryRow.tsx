"use client";

import { useId, useState } from "react";
import { formatPortions, type SessionFueling, swapFuelItem } from "@/entities/fuel-item";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** Tujuan fokus setelah barisnya diganti item lain. */
export const CARRY_HEADING_ID = "bawa";

type CarryItem = NonNullable<SessionFueling["plan"]["carbs"]>["carry"][number];

/** Satu item bawaan; "Ganti" menawarkan item sejenis berkarbo setara dan memperbarui stok (FR-FUE-05). */
export function CarryRow({ item: { itemId, name, portionDesc, portions, alternatives }, onSwapped }: { item: CarryItem; onSwapped: () => Promise<boolean> }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const [picked, setPicked] = useState<string[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    const [toId] = picked;
    if (!toId) throw new Error(t("Pilih penggantinya dulu."));
    await swapFuelItem(itemId, toId);
    if (!(await onSwapped())) return; // terganti; StaleNotice mengambil fokus
    document.getElementById(CARRY_HEADING_ID)?.focus();
  });
  return (
    <li className="border-rule py-2 not-first:border-t">
      <div className="flex items-center justify-between gap-4">
        <p className="min-w-0 wrap-anywhere">
          <span className="block text-lg font-semibold">{name}, {formatPortions(t, portions)}</span>
          <span className="block text-base text-muted">{t("1 porsi = {portionDesc}", { portionDesc })}</span>
        </p>
        {alternatives.length > 0 && <Button variant="teks" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={panelId} aria-label={`${open ? t("Batal ganti") : t("Ganti")} ${name}`}>{open ? t("Batal") : t("Ganti")}</Button>}
      </div>
      <form id={panelId} hidden={!open} onSubmit={submit} className="mt-2 mb-2">
        <ChoiceField legend={t("Ganti {name} dengan", { name })} help={t("Karbonya setara. Stokmu ikut diperbarui.")} options={alternatives.map(({ id, name: label }) => ({ value: id, label }))} value={picked} onChange={setPicked} />
        {message && <p role="alert" className="mt-2 text-danger">{message}</p>}
        <div className="mt-3"><Button type="submit" pendingLabel={pending && t("Mengganti…")}>{t("Pakai ini")}</Button></div>
      </form>
    </li>
  );
}
