import { EyeOff, type LucideIcon } from "lucide-react";
import { ChoiceField } from "@/shared/ui";
import { groupNote, type ItemOption } from "../lib/item-options";
import { Collapsible, focusTitle } from "./Collapsible";

type StockGroupProps = { legend: string; icon: LucideIcon; options: ItemOption[]; stock: string[]; searching: boolean; open: boolean; onToggle: (open: boolean) => void; onChange: (stock: string[]) => void; onHide: (id: string) => void };

/** Judul kelompok menyebut isi stok supaya tetap terbaca saat tertutup. */
export function StockGroup({ legend, icon, options, stock, searching, open, onToggle, onChange, onHide }: StockGroupProps) {
  const rows = options.map((option) => ({
    ...option,
    trailing: (
      <button type="button" aria-label={`Sembunyikan ${option.label}`} title="Sembunyikan" onClick={(event) => { focusTitle(event.currentTarget); onHide(option.value); }} className="flex w-14 shrink-0 cursor-pointer items-center justify-center rounded-control hover:outline-2 hover:-outline-offset-4 hover:outline-current focus-visible:-outline-offset-4">
        <EyeOff aria-hidden size={22} />
      </button>
    ),
  }));
  return (
    <Collapsible title={legend} icon={icon} note={groupNote(options, stock, searching)} open={open} onToggle={onToggle}>
      <ChoiceField legend={legend} hideLegend multiple options={rows} value={stock} onChange={onChange} />
    </Collapsible>
  );
}
