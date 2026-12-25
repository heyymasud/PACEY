"use client";

import { EyeOff } from "lucide-react";
import { useState } from "react";
import type { FuelItem } from "@/entities/fuel-item";
import { Button } from "@/shared/ui";
import { hiddenReason, needText } from "../lib/need-text";
import { Collapsible, focusTitle } from "./Collapsible";
import { useT } from "@/shared/i18n";

type HiddenGroupProps = { items: FuelItem[]; searching: boolean; open: boolean; onToggle: (open: boolean) => void; onShow: (item: FuelItem) => void };

/** Item yang tidak dipakai di rencana, beserta alasannya. Yang jelas memuat alergen tidak bisa ditampilkan (BR-FUE-05). */
export function HiddenGroup({ items, searching, open, onToggle, onShow }: HiddenGroupProps) {
  const t = useT();
  const [asking, setAsking] = useState<string | null>(null);
  return (
    <Collapsible title={t("Disembunyikan")} icon={EyeOff} note={`${items.length} ${searching ? t("cocok") : t("item tidak dipakai di rencana")}`} open={open} onToggle={onToggle}>
      <ul className="surface">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-rule px-5 py-3 not-first:border-t">
            <span className="min-w-0 wrap-anywhere">
              <span className="block text-lg leading-tight font-semibold">{item.name}</span>
              <span className="mt-0.5 block text-base text-muted">{hiddenReason(t, item)}</span>
            </span>
            {item.contains.length === 0 && asking !== item.id && (
              <Button aria-label={t("Tampilkan {name}", { name: item.name })} onClick={(event) => {
                if (item.toCheck.length > 0) return setAsking(item.id);
                focusTitle(event.currentTarget);
                onShow(item);
              }}>{t("Tampilkan")}</Button>
            )}
            {asking === item.id && (
              <div role="group" aria-label={t("Cek {name}", { name: item.name })} className="flex w-full flex-col gap-3 pb-1">
                <p className="text-base">{t("Sudah baca bahan dan alergennya? {name} harus sesuai untuk:", { name: item.name })}{" "}<strong>{needText(t, item.toCheck)}</strong>.</p>
                <div className="flex flex-wrap gap-3">
                  <Button autoFocus onClick={(event) => { focusTitle(event.currentTarget); setAsking(null); }}>{t("Batal")}</Button>
                  <Button onClick={(event) => { focusTitle(event.currentTarget); setAsking(null); onShow(item); }}>{t("Sudah, tampilkan")}</Button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Collapsible>
  );
}
