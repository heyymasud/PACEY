"use client";

import { useEffect, useState } from "react";
import { saveFuelStock } from "@/entities/fuel-item";
import { createStockSaver, type SaveStatus } from "../lib/stock-saver";

const SAVED_TOAST_MS = 2500;

export function useStock(initial: string[]) {
  const [stock, setStock] = useState(initial);
  const [status, setStatus] = useState<SaveStatus | null>(null);
  const [change] = useState(() => createStockSaver({ initial, save: saveFuelStock, onStock: setStock, onStatus: setStatus }));

  // Berhasil hilang sendiri (tiap simpan memulai ulang hitungannya); gagal tetap tampil sampai percobaan berikutnya.
  useEffect(() => {
    if (!status || status.failed) return;
    const timer = setTimeout(() => setStatus(null), SAVED_TOAST_MS);
    return () => clearTimeout(timer);
  }, [status]);

  return { stock, status, change, notify: setStatus };
}
