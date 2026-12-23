import { ChevronDown } from "lucide-react";
import { ChoiceField } from "@/shared/ui";
import { groupNote, type ItemOption } from "../lib/item-options";

type StockGroupProps = { legend: string; options: ItemOption[]; stock: string[]; searching: boolean; open: boolean; onToggle: (open: boolean) => void; onChange: (stock: string[]) => void };

/** Kelompok yang bisa dibuka/tutup; judulnya menyebut isi stok supaya tetap terbaca saat tertutup. */
export function StockGroup({ legend, options, stock, searching, open, onToggle, onChange }: StockGroupProps) {
  return (
    <details open={open} onToggle={(event) => onToggle(event.currentTarget.open)} className="group">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 border border-rule bg-field px-4 py-2.5 focus-visible:-outline-offset-4">
        <span className="min-w-0 wrap-anywhere">
          <span className="block text-lg leading-tight font-semibold [summary:hover_&]:underline">{legend}</span>
          <span className="mt-0.5 line-clamp-2 text-base text-muted">{groupNote(options, stock, searching)}</span>
        </span>
        <ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" />
      </summary>
      <div className="-mt-px"><ChoiceField legend={legend} hideLegend multiple options={options} value={stock} onChange={onChange} /></div>
    </details>
  );
}
