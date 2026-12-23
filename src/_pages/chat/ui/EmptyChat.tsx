import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS } from "@/shared/ui";

const EXAMPLES = ["Besok aku lembur, geser sesiku", "Kenapa sesiku santai terus?", "Lututku pegal setelah gowes", "Sesi hari ini harus sekuat apa?"];

/** Belum ada obrolan: contoh yang bisa diketuk, dan ke mana pesannya dikirim. */
export function EmptyChat({ onPick }: { onPick: (example: string) => void }) {
  return (
    <section aria-labelledby="judul-contoh" className="border border-rule bg-field">
      <h2 id="judul-contoh" className="px-4 pt-3 font-data text-2xl font-semibold">Mau tanya apa?</h2>
      <ul className="mt-2">
        {EXAMPLES.map((example) => <li key={example} className="border-t border-rule"><button type="button" onClick={() => onPick(example)} className="min-h-12 w-full px-4 py-2 text-left text-lg hover:underline focus-visible:-outline-offset-4">{example}</button></li>)}
      </ul>
      <p className="border-t border-rule px-4 py-3 text-base text-muted">Pesan dan data latihanmu diproses layanan AI gratis di luar PACEY, yang bisa memakainya untuk melatih model. <Link href={ROUTES.privacy} className={LINK_CLASS}>Data yang dikirim</Link></p>
    </section>
  );
}
