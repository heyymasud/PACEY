import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

function Guide({ title, open, children }: { title: string; open: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border border-rule bg-field [&+&]:border-t-0">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 text-lg font-semibold focus-visible:-outline-offset-4">{title}<ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <ol className="list-decimal space-y-1 px-4 pb-4 pl-9 text-lg">{children}</ol>
    </details>
  );
}

/** Panduan Add to Home Screen (FR-ONB-13); panduan perangkat ini terbuka. */
export function InstallGuide() {
  const isIos = /iPhone|iPad/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  return (
    <div>
      <Guide title="iPhone (Safari)" open={isIos || !isAndroid}>
        <li>Ketuk tombol Bagikan (kotak dengan panah ke atas).</li>
        <li>Pilih &quot;Tambah ke Layar Utama&quot;.</li>
        <li>Ketuk &quot;Tambah&quot;, lalu buka PACEY dari ikonnya.</li>
      </Guide>
      <Guide title="Android (Chrome)" open={isAndroid || !isIos}>
        <li>Ketuk menu tiga titik di kanan atas.</li>
        <li>Pilih &quot;Tambahkan ke layar utama&quot; atau &quot;Instal aplikasi&quot;.</li>
        <li>Buka PACEY dari ikonnya.</li>
      </Guide>
    </div>
  );
}
