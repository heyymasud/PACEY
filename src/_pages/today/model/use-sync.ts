"use client";

import { useEffect, useState } from "react";
import { useSubmit } from "@/shared/lib";
import { requestSync } from "../api/actions";

/** Worker biasanya selesai mengambil data dalam beberapa detik. */
const RELOAD_AFTER_MS = 8_000;

/** Minta data terbaru, tunggu worker, lalu muat ulang layar lewat `onSynced`. */
export function useSync(onSynced: () => Promise<unknown>) {
  const [requests, setRequests] = useState(0);
  const [phase, setPhase] = useState<"diam" | "menunggu" | "selesai" | "gagal">("diam");
  const { pending, submit, message } = useSubmit(async () => {
    await requestSync();
    setPhase("menunggu");
    setRequests((n) => n + 1);
  });
  useEffect(() => {
    if (requests === 0) return;
    const timer = setTimeout(() => onSynced().then(() => setPhase("selesai"), () => setPhase("gagal")), RELOAD_AFTER_MS);
    return () => clearTimeout(timer);
  }, [requests, onSynced]);
  return { pending, submit, message, phase };
}
