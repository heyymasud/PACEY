"use client";

import { useEffect, useRef } from "react";
import type { Today } from "@/entities/training-day";
import { ApiError } from "@/shared/api";
import { useT } from "@/shared/i18n";
import { showToast, useAction } from "@/shared/lib";
import { requestSync } from "../api/actions";
import { readSyncResult } from "../lib/sync-result";

/** Worker biasanya selesai dalam beberapa detik: layar dimuat ulang tiap jeda ini sampai datanya berubah. */
const WAITS_MS = [3_000, 3_000, 4_000, 5_000];

const COOLDOWN = 429;

/** Minta data terbaru, tunggu worker, lalu kabari hasilnya lewat toast. `emptyText` = tidak ada ride baru. */
export function useSync(today: Pick<Today, "lastSyncAt" | "rides">, reload: () => Promise<Today>, emptyText: string) {
  const t = useT();
  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);
  return useAction(async () => {
    try {
      await requestSync();
    } catch (error) {
      if (!(error instanceof ApiError && error.status === COOLDOWN)) throw error;
      return showToast(t(error.message), { tone: "info" }); // bukan kegagalan, dan mengulang sekarang percuma
    }
    for (const wait of WAITS_MS) {
      await new Promise((resolve) => setTimeout(resolve, wait));
      if (!isMounted.current) return;
      const result = readSyncResult(today, await reload());
      if (result === "ride") return t("Ride-mu sudah masuk.");
      if (result === "terbaru") return showToast(emptyText, { tone: "info" });
    }
    showToast(t("Data masih diambil. Buka lagi layar ini sebentar lagi."), { tone: "info" });
  });
}
