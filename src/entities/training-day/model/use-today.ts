"use client";

import { useLoad } from "@/shared/lib";
import { fetchToday } from "../api/fetch-today";

/** `reload` melempar bila gagal; `retry` menampilkan galatnya. */
export function useToday() {
  const { data: today, error, reload, retry } = useLoad(fetchToday);
  return { today, error: error?.message ?? null, reload, retry };
}
