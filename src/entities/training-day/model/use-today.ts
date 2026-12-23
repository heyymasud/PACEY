"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchToday } from "../api/fetch-today";
import type { Today } from "./types";

/** `reload` melempar bila gagal; `retry` menampilkan galatnya. */
export function useToday() {
  const [today, setToday] = useState<Today | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => fetchToday().then((loaded) => { setToday(loaded); setError(null); }), []);
  const retry = useCallback(() => { reload().catch((reason: Error) => setError(reason.message)); }, [reload]);
  useEffect(retry, [retry]);

  return { today, error, reload, retry };
}
