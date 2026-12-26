import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Keadaan kosong: ikon, satu kalimat pendek, kapan terisi, dan satu aksi bila ada. */
export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-2 py-5 text-center">
      <span aria-hidden className="well grid size-18 place-items-center rounded-full text-mark"><Icon size={30} strokeWidth={2} /></span>
      <p className="mt-4 type-heading text-balance">{title}</p>
      {children && <p className="mt-1.5 max-w-[22rem] text-base text-balance text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
