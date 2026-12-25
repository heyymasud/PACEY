"use client";

import { useRef, useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, Panel } from "@/shared/ui";
import { createInvite } from "../api/admin-api";
import { useT } from "@/shared/i18n";

/** Tautannya hanya tampil sekali: setelah pindah layar, buat yang baru. */
export function InviteFriend() {
  const t = useT();
  const [url, setUrl] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const linkRef = useRef<HTMLParagraphElement>(null);
  const { pending, submit, message } = useSubmit(async () => { setUrl(await createInvite()); setCopyStatus(""); });

  async function copy(link: string) {
    const isCopied = await navigator.clipboard.writeText(link).then(() => true, () => false);
    if (!isCopied && linkRef.current) window.getSelection()?.selectAllChildren(linkRef.current);
    setCopyStatus(isCopied ? t("Tersalin.") : t("Belum tersalin. Tautannya sudah terpilih, salin manual."));
  }

  return (
    <Panel title={t("Undang teman")}>
      <p className="mb-4 text-lg">{t("Satu tautan untuk satu orang, berlaku 7 hari.")}</p>
      {url && (
        <div className="mb-4 flex flex-col items-start gap-3">
          <p ref={linkRef} className="w-full rounded-control well px-4 py-3 text-base font-semibold wrap-anywhere select-all">{url}</p>
          <p className="text-base text-muted">{t("Kirim ke temanmu sekarang. Tautan ini tidak tampil lagi setelah kamu pindah layar.")}</p>
          <Button onClick={() => copy(url)}>{t("Salin")}</Button>
        </div>
      )}
      <p role="status" className="mb-3 text-base font-semibold empty:hidden">{copyStatus}</p>
      {message && <p role="alert" className="mb-3 text-base text-danger">{message}</p>}
      <Button variant={url ? "biasa" : "utama"} onClick={submit} pendingLabel={pending && t("Membuat…")}>{url ? t("Buat tautan lain") : t("Buat tautan")}</Button>
    </Panel>
  );
}
