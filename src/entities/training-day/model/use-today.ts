"use client";

import { useLoad } from "@/shared/lib";
import { fetchToday } from "../api/fetch-today";

/** `reload` melempar bila gagal; `retry` menampilkan galatnya; `refresh` untuk setelah menyimpan (lihat useLoad). */
export function useToday() {
  const { data: today, error, stale, reload, refresh, retry } = useLoad(fetchToday);
  return { today, error: error?.message ?? null, stale, reload, refresh, retry };
}
