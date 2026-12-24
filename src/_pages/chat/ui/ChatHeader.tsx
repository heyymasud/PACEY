import { NotebookPen } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ROUTES } from "@/shared/config";
import { BrandMark, TITLE_CLASS } from "@/shared/ui";

type ChatHeaderProps = { /** Nama hari menempel di bawah kepala, jadi isi memudar lebih rendah; blok 112/119 tidak boleh ikut memudar. */ hasDays?: boolean; /** Tombol gejala darurat. */ children?: ReactNode };

/** Kepala Coach, selalu terlihat. Isi yang digulir memudar di baliknya, jadi latarnya tetap latar halaman. Di teks sangat besar tinggal tombolnya. */
export function ChatHeader({ hasDays = false, children }: ChatHeaderProps) {
  return (
    <>
      <div aria-hidden className={`top-fade pointer-events-none fixed inset-0 z-4 ${hasDays ? "[--fade:60px]" : "[--fade:12px]"}`} />
      <header className="sticky top-0 z-6 -mt-7 flex items-center justify-end gap-2 pt-[max(1.125rem,env(safe-area-inset-top))] pb-3">
        <span className="hidden min-[23rem]:block"><BrandMark /></span>
        <h1 className={`sr-only min-[18.5rem]:not-sr-only min-[18.5rem]:flex-1 ${TITLE_CLASS}`}>Coach</h1>
        {children}
        <Link href={ROUTES.memories} aria-label="Yang coach ingat" title="Yang coach ingat" className="glass grid size-12 shrink-0 place-items-center !rounded-full transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px"><NotebookPen aria-hidden size={22} /></Link>
      </header>
    </>
  );
}
