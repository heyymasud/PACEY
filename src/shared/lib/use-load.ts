"use client";

import { useCallback, useEffect, useState } from "react";

/** Muat data layar. `reload` melempar bila gagal; `retry` menampilkan galatnya. `load` harus stabil (useCallback atau fungsi modul). */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const reload = useCallback(() => load().then((loaded) => { setData(loaded); setError(null); }), [load]);
  const retry = useCallback(() => { reload().catch(setError); }, [reload]);
  useEffect(retry, [retry]);
  return { data, error, reload, retry };
}
