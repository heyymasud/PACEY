import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/** Tombol kembali di atas judul halaman dalam. */
export function BackLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="glass inline-flex min-h-11.5 items-center gap-2 !rounded-full pr-4.5 pl-3.5 text-base font-semibold transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px motion-reduce:hover:underline"><ArrowLeft aria-hidden size={20} />{children}</Link>;
}
