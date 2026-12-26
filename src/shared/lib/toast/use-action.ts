"use client";

import { useState } from "react";
import { useT } from "../../i18n";
import { dismissToast, showToast } from "./toast";

/** Aksi satu ketukan: hasilnya toast. Teks yang dikembalikan `action` = kabar berhasil (sudah diterjemahkan); galat = toast yang menetap dengan "Coba lagi". */
export function useAction<A extends unknown[]>(action: (...args: A) => Promise<string | void>) {
  const t = useT();
  const [pending, setPending] = useState(false);
  async function run(...args: A): Promise<void> {
    setPending(true);
    dismissToast();
    try {
      const done = await action(...args);
      if (done) showToast(done);
    } catch (error) {
      showToast(t(error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi."), { tone: "gagal", action: { label: t("Coba lagi"), onAction: () => void run(...args) } });
    }
    setPending(false);
  }
  return { pending, run };
}
