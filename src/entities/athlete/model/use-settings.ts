"use client";

import { useLoad } from "@/shared/lib";
import { fetchSettings } from "../api/athlete-api";

/** Isian pengguna untuk onboarding dan Pengaturan. `reload` dipanggil setelah menyimpan dan melempar bila gagal, supaya layar tidak lanjut dengan data lama. */
export function useSettings() {
  const { data: settings, error, reload, retry } = useLoad(fetchSettings);
  return { settings, error: error?.message ?? null, reload, retry };
}
