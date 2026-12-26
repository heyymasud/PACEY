import { Ellipsis } from "lucide-react";
import { ICON_BUTTON_CLASS } from "./icon-button-class";

/** Tombol titik tiga: membuka action sheet satu objek. `label` menyebut objeknya. */
export function MoreButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" aria-label={label} aria-haspopup="dialog" onClick={onClick} className={ICON_BUTTON_CLASS}><Ellipsis aria-hidden size={22} strokeWidth={2.4} /></button>;
}
