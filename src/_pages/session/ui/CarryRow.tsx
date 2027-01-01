"use client";

import { ArrowLeftRight, Banana } from "lucide-react";
import { useState } from "react";
import { formatPortions, type SessionFueling, swapFuelItem } from "@/entities/fuel-item";
import { showToast, useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions, ICON_LINE_CLASS, ListRow, Sheet } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** Tujuan fokus setelah barisnya diganti item lain. */
export const CARRY_HEADING_ID = "bawa";

type CarryItem = NonNullable<SessionFueling["plan"]["carbs"]>["carry"][number];

function SwapForm({ item: { itemId, name, alternatives }, onSwapped, onDone }: { item: CarryItem; onSwapped: () => Promise<boolean>; onDone: () => void }) {
  const t = useT();
  const [picked, setPicked] = useState<string[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    const next = alternatives.find(({ id }) => id === picked[0]);
    if (!next) throw new Error(t("Pilih penggantinya dulu."));
    await swapFuelItem(itemId, next.id);
    const isFresh = await onSwapped();
    onDone();
    showToast(t("{name} diganti {next}.", { name, next: next.name }));
    if (isFresh) document.getElementById(CARRY_HEADING_ID)?.focus(); // gagal memuat ulang: StaleNotice mengambil fokus
  });
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <ChoiceField legend={t("Ganti {name} dengan", { name })} hideLegend options={alternatives.map(({ id, name: label }) => ({ value: id, label }))} value={picked} onChange={setPicked} />
      <FormActions submitLabel={t("Pakai ini")} pendingLabel={t("Mengganti…")} failTitle={t("Belum bisa diganti")} pending={pending} message={message} />
    </form>
  );
}

/** Satu item bawaan; barisnya menawarkan item sejenis berkarbo setara dan memperbarui stok (FR-FUE-05). */
export function CarryRow({ item, onSwapped }: { item: CarryItem; onSwapped: () => Promise<boolean> }) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  const canSwap = item.alternatives.length > 0;
  const close = () => setIsOpen(false);
  return (
    <li className={ICON_LINE_CLASS}>
      <ListRow icon={canSwap ? ArrowLeftRight : Banana} label={`${item.name}, ${formatPortions(t, item.portions)}`} detail={t("1 porsi = {portionDesc}", { portionDesc: item.portionDesc })} onClick={canSwap ? () => setIsOpen(true) : undefined} />
      <Sheet open={isOpen} onClose={close} isForm title={t("Ganti {name} dengan", { name: item.name })} subtitle={t("Karbonya setara. Stokmu ikut diperbarui.")}><SwapForm item={item} onSwapped={onSwapped} onDone={close} /></Sheet>
    </li>
  );
}
