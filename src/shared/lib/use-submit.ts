"use client";

import { useEffect, useRef, useState } from "react";

type Failure = { message: string; fields: Record<string, string[] | undefined> };

/** Kirim formulir: status proses, galat umum dan per field, fokus ke field salah pertama. Isian tidak pernah dihapus. */
export function useSubmit(action: () => Promise<unknown>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  useEffect(() => {
    if (failure) formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [failure]);

  async function submit(event?: { preventDefault(): void }) {
    event?.preventDefault();
    setPending(true);
    setFailure(null);
    try {
      await action();
    } catch (error) {
      // Hanya formulir ber-formRef yang menampilkan galat per field; tanpa itu pesan umum harus tetap tampil.
      const fields = formRef.current && error instanceof Error && "fields" in error ? (error.fields as Failure["fields"]) : {};
      setFailure({ message: error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.", fields });
    }
    setPending(false);
  }

  const hasFieldErrors = failure !== null && Object.keys(failure.fields).length > 0;
  return {
    formRef, pending, submit,
    fieldError: (name: string) => failure?.fields[name]?.[0],
    /** Galat tanpa field, mis. jaringan. */
    message: failure && !hasFieldErrors ? failure.message : null,
  };
}
