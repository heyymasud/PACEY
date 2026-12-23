"use client";

import { useCallback, useEffect, useState } from "react";

/** Muat data layar. `reload` melempar bila gagal; `retry` menampilkan galatnya; `refresh` untuk setelah menyimpan: gagal hanya menandai data `stale`, karena simpannya sudah berhasil. `load` harus stabil (useCallback atau fungsi modul). */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [stale, setStale] = useState(false);
  const reload = useCallback(() => load().then((loaded) => { setData(loaded); setError(null); setStale(false); }), [load]);
  const refresh = () => reload().then(() => true, () => { setStale(true); return false; });
  const retry = useCallback(() => { reload().catch(setError); }, [reload]);
  useEffect(retry, [retry]);
  return { data, error, stale, reload, refresh, retry };
}
