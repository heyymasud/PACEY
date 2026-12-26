"use client";

import type { LucideIcon } from "lucide-react";
import { ListRow } from "./ListRow";
import { Sheet } from "./Sheet";

type SheetAction = { icon: LucideIcon; label: string; detail?: string; tone?: "biasa" | "bahaya"; onSelect: () => void };
type ActionSheetProps = { open: boolean; onClose: () => void; title: string; subtitle?: string; actions: SheetAction[] };

/** Beberapa aksi untuk satu objek. Memilih menutup lembarnya dulu, baru menjalankan aksinya (biasanya membuka lembar atau dialog lain). */
export function ActionSheet({ open, onClose, title, subtitle, actions }: ActionSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <ul className="-mx-5 divide-y divide-rule lg:-mx-7 lg:px-2">
        {actions.map(({ onSelect, ...action }) => <li key={action.label}><ListRow {...action} hasChevron={false} onClick={() => { onClose(); onSelect(); }} /></li>)}
      </ul>
    </Sheet>
  );
}
