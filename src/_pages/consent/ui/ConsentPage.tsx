import { ROUTES } from "@/shared/config";
import { LINK_CLASS, Panel, TITLE_CLASS } from "@/shared/ui";
import { ConsentForm } from "./ConsentForm";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const consentMetadata = pageTitle("Persetujuan");

const FACTS = [
  "PACEY membaca data latihan dan kesehatanmu dari intervals.icu: ride, detak jantung, tidur, dan berat badan.",
  "Program, ulasan ride, dan jawaban coach dibuat oleh penyedia AI di luar Indonesia.",
  "Paket AI yang dipakai sekarang gratis: penyedianya boleh menyimpan datamu dan memakainya untuk melatih model.",
  "Datamu tidak dijual dan tidak terlihat pengguna lain, termasuk admin.",
  "Kamu bisa memutus koneksi atau menghapus akunmu kapan saja di Pengaturan.",
];

/** Persetujuan eksplisit sebelum data apa pun disimpan (FR-ONB-14, NFR-PRV-01). */
export async function ConsentPage() {
  const t = await getT();
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pt-8 pb-16 wrap-anywhere sm:max-w-lg">
      <h1 className={TITLE_CLASS}>{t("Sebelum mulai")}</h1>
      <Panel title={t("Yang perlu kamu tahu")}>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-lg">{FACTS.map((fact) => <li key={fact}>{t(fact)}</li>)}</ul>
        <a href={ROUTES.privacy} target="_blank" rel="noreferrer" className={`${LINK_CLASS} mt-2 text-base`}>{t("Baca kebijakan privasi lengkap")}</a>
      </Panel>
      <ConsentForm />
    </main>
  );
}
