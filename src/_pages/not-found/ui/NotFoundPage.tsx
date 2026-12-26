import { ROUTES } from "@/shared/config";
import { BrandMark, ButtonLink, TITLE_CLASS } from "@/shared/ui";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const notFoundMetadata = pageTitle("Halaman tidak ada");

export async function NotFoundPage() {
  const t = await getT();
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <p aria-hidden className="flex items-center gap-3 text-xl font-extrabold tracking-tight"><BrandMark />PACEY</p>
      <div>
        <h1 className={`wrap-anywhere ${TITLE_CLASS}`}>{t("Halaman ini tidak ada")}</h1>
        <p className="mt-3 text-base text-muted">{t("Alamatnya mungkin salah ketik atau sudah pindah.")}</p>
      </div>
      <ButtonLink href={ROUTES.home} variant="utama">{t("Ke Hari ini")}</ButtonLink>
    </main>
  );
}
