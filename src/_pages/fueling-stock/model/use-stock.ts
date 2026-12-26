"use client";

import { useState } from "react";
import { saveFuelStock } from "@/entities/fuel-item";
import { useT } from "@/shared/i18n";
import { showToast } from "@/shared/lib";
import { createStockSaver } from "../lib/stock-saver";

export function useStock(initial: string[]) {
  const t = useT();
  const [stock, setStock] = useState(initial);
  const [change] = useState(() => createStockSaver({ initial, save: saveFuelStock, onStock: setStock, onStatus: ({ text, failed }) => showToast(t(text), { tone: failed ? "gagal" : "berhasil" }) }));
  return { stock, change };
}
