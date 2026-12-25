import { ROUTES, sessionPath } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { StockView } from "./StockView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const fuelingStockMetadata = pageTitle("Stok fueling saya");

/** `?sesi=` = dibuka dari halaman sesi itu. */
export async function FuelingStockPage({ searchParams }: { searchParams: Promise<{ sesi?: string | string[] }> }) {
  const t = await getT();
  const { sesi } = await searchParams;
  return (
    <>
      {typeof sesi === "string" && sesi ? <BackLink href={sessionPath(sesi)}>{t("Sesi")}</BackLink> : <BackLink href={ROUTES.settings}>{t("Pengaturan")}</BackLink>}
      <h1 className={`mt-5 ${TITLE_CLASS}`}>{t("Stok fueling saya")}</h1>
      <p className="mt-2 mb-6 max-w-prose text-lg text-muted">{t("Rencana makan saat ride memakai yang kamu centang.")}</p>
      <StockView />
    </>
  );
}
