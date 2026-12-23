import { TITLE_CLASS } from "@/shared/ui";
import { StockView } from "./StockView";

export const fuelingStockMetadata = { title: "Stok fueling saya — PACEY" };

export function FuelingStockPage() {
  return (
    <>
      <h1 className={TITLE_CLASS}>Stok fueling saya</h1>
      <p className="mt-2 mb-6 max-w-prose text-lg text-muted">Rencana makan saat ride memakai yang kamu centang.</p>
      <StockView />
    </>
  );
}
