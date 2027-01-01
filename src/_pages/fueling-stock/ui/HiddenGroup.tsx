"use client";

import { EyeOff } from "lucide-react";
import { useRef, useState } from "react";
import type { FuelItem } from "@/entities/fuel-item";
import { Button, ConfirmDialog, TEXT_LINE_CLASS } from "@/shared/ui";
import { hiddenReason, needText } from "../lib/need-text";
import { Collapsible, focusTitle } from "./Collapsible";
import { useT } from "@/shared/i18n";

type HiddenGroupProps = { items: FuelItem[]; searching: boolean; open: boolean; onToggle: (open: boolean) => void; onShow: (item: FuelItem) => void };

/** Item yang tidak dipakai di rencana, beserta alasannya. Yang jelas memuat alergen tidak bisa ditampilkan (BR-FUE-05). */
export function HiddenGroup({ items, searching, open, onToggle, onShow }: HiddenGroupProps) {
  const t = useT();
  const [asking, setAsking] = useState<FuelItem | null>(null);
  /** Barisnya hilang setelah ditampilkan: fokus pindah ke judul kelompoknya. */
  const askedFrom = useRef<HTMLElement | null>(null);
  return (
    <Collapsible title={t("Disembunyikan")} icon={EyeOff} note={`${items.length} ${searching ? t("cocok") : t("item tidak dipakai di rencana")}`} open={open} onToggle={onToggle}>
      <ul className="surface overflow-hidden">
        {items.map((item) => (
          <li key={item.id} className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 ${TEXT_LINE_CLASS}`}>
            <span className="min-w-0 wrap-anywhere">
              <span className="block text-lg leading-tight font-semibold">{item.name}</span>
              <span className="mt-0.5 block text-sm text-muted">{hiddenReason(t, item)}</span>
            </span>
            {item.contains.length === 0 && (
              <Button aria-label={t("Tampilkan {name}", { name: item.name })} onClick={(event) => {
                askedFrom.current = event.currentTarget;
                if (item.toCheck.length > 0) return setAsking(item);
                focusTitle(event.currentTarget);
                onShow(item);
              }}>{t("Tampilkan")}</Button>
            )}
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={asking !== null} onClose={() => setAsking(null)} title={t("Sudah baca bahannya?")} confirmLabel={t("Sudah, tampilkan")} cancelLabel={t("Belum")}
        onConfirm={() => { if (!asking) return; setAsking(null); if (askedFrom.current) focusTitle(askedFrom.current); onShow(asking); }}
      >
        {asking && <p>{t("Bahan dan alergen {name} harus sesuai untuk:", { name: asking.name })}{" "}<strong>{needText(t, asking.toCheck)}</strong>.</p>}
      </ConfirmDialog>
    </Collapsible>
  );
}
