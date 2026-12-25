"use client";

import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { INLINE_LINK_CLASS } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const EXAMPLES = ["Besok aku lembur, geser sesiku", "Kenapa sesiku santai terus?", "Lututku pegal setelah gowes", "Sesi hari ini harus sekuat apa?"];

/** Belum ada obrolan: contoh yang bisa diketuk, dan ke mana pesannya dikirim. */
export function EmptyChat({ onPick }: { onPick: (example: string) => void }) {
  const t = useT();
  return (
    <section aria-labelledby="judul-contoh" className="surface">
      <h2 id="judul-contoh" className="px-5 pt-4 type-heading">{t("Mau tanya apa?")}</h2>
      <ul className="mt-2">
        {EXAMPLES.map((example) => <li key={example} className="border-t border-rule"><button type="button" onClick={() => onPick(t(example))} className="min-h-12 w-full px-5 py-2 text-left text-lg hover:underline focus-visible:-outline-offset-4">{t(example)}</button></li>)}
      </ul>
      <p className="border-t border-rule px-5 py-3 text-base text-muted">{t("Pesan dan data latihanmu diproses layanan AI gratis di luar PACEY, yang bisa memakainya untuk melatih model.")}{" "}<Link href={ROUTES.privacy} className={INLINE_LINK_CLASS}>{t("Data yang dikirim")}</Link></p>
    </section>
  );
}
