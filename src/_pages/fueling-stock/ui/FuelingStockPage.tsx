import { ROUTES, sessionPath } from "@/shared/config";
import { PageHeader } from "@/shared/ui";
import { StockView } from "./StockView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const fuelingStockMetadata = pageTitle("Stok fueling saya");

/** `?sesi=` = dibuka dari halaman sesi itu. */
export async function FuelingStockPage({ searchParams }: { searchParams: Promise<{ sesi?: string | string[] }> }) {
  const t = await getT();
  const { sesi } = await searchParams;
  return (
    <>
      <PageHeader back={typeof sesi === "string" && sesi ? sessionPath(sesi) : ROUTES.settings} title={t("Stok fueling saya")} detail={t("Rencana makan saat ride memakai yang kamu centang.")} />
      <StockView />
    </>
  );
}
