"use client";

import { useState } from "react";
import { saveFuelStock } from "@/entities/fuel-item";
import { createStockSaver, type SaveStatus } from "../lib/stock-saver";

export function useStock(initial: string[]) {
  const [stock, setStock] = useState(initial);
  const [status, setStatus] = useState<SaveStatus | null>(null);
  const [change] = useState(() => createStockSaver({ initial, save: saveFuelStock, onStock: setStock, onStatus: setStatus }));
  return { stock, status, change };
}
