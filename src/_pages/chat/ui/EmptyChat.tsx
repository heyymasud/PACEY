"use client";

import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { INLINE_LINK_CLASS, TEXT_LINE_CLASS } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const EXAMPLES = ["Besok aku lembur, geser sesiku", "Kenapa sesiku santai terus?", "Lututku pegal setelah gowes", "Sesi hari ini harus sekuat apa?"];

/** Belum ada obrolan: contoh yang bisa diketuk, dan ke mana pesannya dikirim. */
export function EmptyChat({ onPick }: { onPick: (example: string) => void }) {
  const t = useT();
  return (
    <section aria-labelledby="judul-contoh">
      <h2 id="judul-contoh" className="mb-3 type-heading">{t("Mau tanya apa?")}</h2>
      <div className="surface overflow-hidden">
      <ul>
        {EXAMPLES.map((example) => <li key={example} className={TEXT_LINE_CLASS}><button type="button" onClick={() => onPick(t(example))} className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-lg font-semibold transition-colors hover:bg-ink/5 focus-visible:-outline-offset-4 active:bg-ink/10">{t(example)}<ArrowUpLeft aria-hidden size={20} className="shrink-0 text-muted" /></button></li>)}
      </ul>
      <p className="border-t border-rule px-5 py-3 text-base text-muted">{t("Pesan dan data latihanmu diproses layanan AI gratis di luar PACEY, yang bisa memakainya untuk melatih model.")}{" "}<Link href={ROUTES.privacy} className={INLINE_LINK_CLASS}>{t("Data yang dikirim")}</Link></p>
      </div>
    </section>
  );
}
