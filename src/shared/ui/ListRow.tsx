import { ChevronRight, ExternalLink, LoaderCircle, type LucideIcon } from "lucide-react";
import Link from "next/link";

type ListRowProps = {
  icon: LucideIcon;
  label: string;
  /** Penjelasan di bawah namanya. */
  detail?: string;
  /** Nilai pendek yang berlaku sekarang, di kanan. */
  value?: string;
  tone?: "biasa" | "bahaya";
  /** Panah kanan: membuka lembar atau halaman. Tanpa panah: langsung berjalan. */
  hasChevron?: boolean;
  /** Sedang berjalan: ikonnya berputar dan ketukan diabaikan. */
  pending?: boolean;
} & ({ /** Alamat luar dibuka di tab baru. */ href: string; onClick?: never } | { href?: never; /** Tanpa aksi = baris diam. */ onClick?: () => void });

const LAYOUT = "flex min-h-14 w-full items-center gap-3.5 px-4 py-2.5 text-left";
const ROW = `group ${LAYOUT} transition-colors focus-visible:-outline-offset-4 aria-disabled:cursor-wait not-aria-disabled:hover:bg-ink/5 not-aria-disabled:active:bg-ink/10`;

/** Satu baris = satu tombol penuh: ikon, nama, keterangan. Garis pembaginya milik pembungkus (divide-y). */
export function ListRow({ icon, label, detail, value, tone = "biasa", hasChevron = true, pending = false, href, onClick }: ListRowProps) {
  const Icon = pending ? LoaderCircle : icon;
  const isExternal = href?.startsWith("http");
  const End = isExternal ? ExternalLink : ChevronRight;
  const content = (
    <>
      <span aria-hidden className={`well grid size-9 shrink-0 place-items-center rounded-xl max-[18.5rem]:hidden ${tone === "bahaya" ? "text-danger" : ""}`}><Icon size={19} strokeWidth={2.2} className={pending ? "motion-safe:animate-spin" : ""} /></span>
      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 wrap-anywhere">
        <span className={value ? "min-w-0" : "min-w-0 flex-1"}>
          <span className={`block text-lg leading-tight font-semibold ${tone === "bahaya" ? "text-danger" : ""}`}>{label}</span>
          {detail && <span className="mt-0.5 block text-sm leading-snug text-muted">{detail}</span>}
        </span>
        {value && <span className="text-sm text-muted">{value}</span>}
      </span>
      {hasChevron && (href || onClick) && <End aria-hidden size={20} className="shrink-0 text-muted" />}
    </>
  );
  if (isExternal) return <a href={href} target="_blank" rel="noreferrer" className={ROW}>{content}</a>;
  if (!href && !onClick && !pending) return <div className={LAYOUT}>{content}</div>;
  return href ? <Link href={href} className={ROW}>{content}</Link> : <button type="button" aria-disabled={pending || undefined} onClick={pending ? undefined : onClick} className={ROW}>{content}</button>;
}
