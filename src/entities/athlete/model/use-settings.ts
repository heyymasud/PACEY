"use client";

import { useLoad } from "@/shared/lib";
import { fetchSettings } from "../api/athlete-api";

/** Isian pengguna untuk onboarding dan Pengaturan. Setelah menyimpan panggil `refresh`; false = tersimpan tetapi datanya masih lama (`stale`), jadi layar tidak boleh lanjut. */
export function useSettings() {
  const { data: settings, error, stale, refresh, retry } = useLoad(fetchSettings);
  return { settings, error: error?.message ?? null, stale, refresh, retry };
}
