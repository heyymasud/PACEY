"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchSettings } from "../api/athlete-api";
import type { Settings } from "./types";

/** Isian pengguna untuk onboarding dan Pengaturan. `reload` dipanggil setelah menyimpan dan melempar bila gagal, supaya layar tidak lanjut dengan data lama. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => fetchSettings().then((loaded) => { setSettings(loaded); setError(null); }), []);
  const retry = useCallback(() => { reload().catch((reason: Error) => setError(reason.message)); }, [reload]);
  useEffect(retry, [retry]);

  return { settings, error, reload, retry };
}
