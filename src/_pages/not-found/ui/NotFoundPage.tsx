import { ROUTES } from "@/shared/config";
import { BrandMark, ButtonLink, TITLE_CLASS } from "@/shared/ui";

export const notFoundMetadata = { title: "Halaman tidak ada — PACEY" };

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <p aria-hidden className="flex items-center gap-3 text-xl font-extrabold tracking-tight"><BrandMark />PACEY</p>
      <div>
        <h1 className={`wrap-anywhere ${TITLE_CLASS}`}>Halaman ini tidak ada</h1>
        <p className="mt-3 text-lg text-muted">Alamatnya mungkin salah ketik atau sudah pindah.</p>
      </div>
      <ButtonLink href={ROUTES.home} variant="utama">Ke Hari ini</ButtonLink>
    </main>
  );
}
