"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** Mulai memuat sebelum pengguna sampai di atas, supaya gulirnya tidak tertahan. */
const AHEAD = "800px 0px 0px";

type OlderLoaderProps = { /** Pesan terlama yang tampil; berganti setelah tiap muatan. */ firstId: string | undefined; isAutomatic: boolean; onLoad: () => Promise<void>; /** Tombolnya terdorong jauh ke atas atau hilang saat sedang terfokus. */ onFocusLost: () => void };

/** Memuat pesan lama saat digulir ke atas. Tombolnya untuk keyboard, dan untuk mengulang bila gagal. */
export function OlderLoader({ firstId, isAutomatic, onLoad, onFocusLost }: OlderLoaderProps) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const { pending, submit, message } = useSubmit(async () => {
    await onLoad();
    if (ref.current?.contains(document.activeElement)) onFocusLost();
  });
  const loadAhead = useEffectEvent(() => { if (!pending && !message) void submit(); });
  useEffect(() => {
    if (!isAutomatic || !ref.current) return;
    const observer = new IntersectionObserver((entries) => { if (entries.some(({ isIntersecting }) => isIntersecting)) loadAhead(); }, { rootMargin: AHEAD });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [firstId, isAutomatic]);
  return (
    <div ref={ref} className="flex min-h-11 flex-col items-center gap-2 pt-2">
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button variant="teks" onClick={submit} pendingLabel={pending && t("Memuat pesan lama…")}>{message ? t("Coba lagi") : t("Muat pesan lama")}</Button>
    </div>
  );
}
