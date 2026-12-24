"use client";

import { useCallback, useEffect, useState } from "react";

/** Muat data layar. `reload` mengembalikan data barunya dan melempar bila gagal; `retry` menampilkan galatnya; `refresh` untuk setelah menyimpan: gagal hanya menambah hitungan `stale` (0 = data terbaru), karena simpannya sudah berhasil. `load` harus stabil (useCallback atau fungsi modul). */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [stale, setStale] = useState(0);
  const reload = useCallback(() => load().then((loaded) => { setData(loaded); setError(null); setStale(0); return loaded; }), [load]);
  const refresh = () => reload().then(() => true, () => { setStale((failures) => failures + 1); return false; });
  const retry = useCallback(() => { reload().catch(setError); }, [reload]);
  useEffect(retry, [retry]);
  return { data, error, stale, reload, refresh, retry };
}
