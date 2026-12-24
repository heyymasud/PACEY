import { ROUTES, sessionPath } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { StockView } from "./StockView";

export const fuelingStockMetadata = { title: "Stok fueling saya — PACEY" };

/** `?sesi=` = dibuka dari halaman sesi itu. */
export async function FuelingStockPage({ searchParams }: { searchParams: Promise<{ sesi?: string | string[] }> }) {
  const { sesi } = await searchParams;
  return (
    <>
      {typeof sesi === "string" && sesi ? <BackLink href={sessionPath(sesi)}>Sesi</BackLink> : <BackLink href={ROUTES.settings}>Pengaturan</BackLink>}
      <h1 className={`mt-5 ${TITLE_CLASS}`}>Stok fueling saya</h1>
      <p className="mt-2 mb-6 max-w-prose text-lg text-muted">Rencana makan saat ride memakai yang kamu centang.</p>
      <StockView />
    </>
  );
}
