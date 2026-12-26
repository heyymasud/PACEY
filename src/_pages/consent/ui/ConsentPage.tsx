import { Cpu, EyeOff, HeartPulse, type LucideIcon, SlidersHorizontal } from "lucide-react";
import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { BrandMark, LINK_CLASS } from "@/shared/ui";
import { AccountMenu } from "./AccountMenu";
import { ConsentForm } from "./ConsentForm";

export const consentMetadata = pageTitle("Persetujuan");

const FACTS: { icon: LucideIcon; title: string; texts: string[] }[] = [
  { icon: HeartPulse, title: "Yang dibaca", texts: ["Data latihan dan kesehatanmu dari intervals.icu: ride, detak jantung, tidur, dan berat badan."] },
  { icon: Cpu, title: "Siapa yang memproses", texts: ["Program, ulasan ride, dan jawaban coach dibuat oleh penyedia AI di luar Indonesia.", "Paket AI yang dipakai sekarang gratis: penyedianya boleh menyimpan datamu dan memakainya untuk melatih model."] },
  { icon: EyeOff, title: "Siapa yang melihat", texts: ["Datamu tidak dijual dan tidak terlihat pengguna lain, termasuk admin."] },
  { icon: SlidersHorizontal, title: "Kendali di tanganmu", texts: ["Kamu bisa memutus koneksi atau menghapus akunmu kapan saja di Profil."] },
];

/** Persetujuan eksplisit sebelum data apa pun disimpan (FR-ONB-14, NFR-PRV-01). */
export async function ConsentPage() {
  const t = await getT();
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-top-safe pb-[calc(1.5rem+env(safe-area-inset-bottom))] wrap-anywhere sm:max-w-lg">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-3 text-xl font-extrabold tracking-tight"><BrandMark />PACEY</p>
        <AccountMenu />
      </header>
      <h1 className="mt-8 type-display text-balance">{t("Datamu, keputusanmu")}</h1>
      <p className="mt-2 text-base text-muted">{t("Baca sebentar sebelum mulai.")}</p>
      <ul className="mt-7 flex flex-col gap-5">
        {FACTS.map(({ icon: Icon, title, texts }) => (
          <li key={title} className="flex gap-4">
            <Icon aria-hidden size={24} strokeWidth={2} className="mt-0.5 shrink-0 text-mark" />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg leading-tight font-bold">{t(title)}</h2>
              <p className="mt-1 text-base text-muted">{texts.map((text) => t(text)).join(" ")}</p>
            </div>
          </li>
        ))}
      </ul>
      <a href={ROUTES.privacy} target="_blank" rel="noreferrer" className={`${LINK_CLASS} mt-2 mb-6 ml-10 self-start text-base font-semibold text-mark`}>{t("Baca kebijakan privasi lengkap")}</a>
      <ConsentForm />
    </main>
  );
}
