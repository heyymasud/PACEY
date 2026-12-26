"use client";

import { Copy, Link2, Share2, UserPlus } from "lucide-react";
import { useRef, useState } from "react";
import { showToast, useAction } from "@/shared/lib";
import { Button, ListGroup, ListRow, Sheet } from "@/shared/ui";
import { createInvite } from "../api/admin-api";
import { useT } from "@/shared/i18n";

/** Tautannya hanya tampil sekali: setelah pindah layar, buat yang baru. */
export function InviteFriend() {
  const t = useT();
  const [url, setUrl] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isManual, setIsManual] = useState(false);
  const linkRef = useRef<HTMLParagraphElement>(null);
  const { pending, run } = useAction(async () => {
    setUrl(await createInvite());
    setIsManual(false);
    setIsOpen(true);
  });

  async function copy(link: string) {
    const isCopied = await navigator.clipboard.writeText(link).then(() => true, () => false);
    setIsManual(!isCopied);
    if (isCopied) return showToast(t("Tautan tersalin."));
    if (linkRef.current) window.getSelection()?.selectAllChildren(linkRef.current);
  }
  const share = (link: string) => navigator.share({ title: "PACEY", url: link }).catch(() => { /* dibatalkan pengguna */ });

  return (
    <>
      <ListGroup title={t("Undang teman")}>
        <ListRow icon={UserPlus} hasChevron={false} pending={pending} onClick={() => run()} label={url ? t("Buat tautan lain") : t("Buat tautan")} detail={t("Satu tautan untuk satu orang, berlaku 7 hari.")} />
        {url && <ListRow icon={Link2} label={t("Lihat tautan tadi")} detail={t("Tidak tampil lagi setelah kamu pindah layar")} onClick={() => setIsOpen(true)} />}
      </ListGroup>
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} title={t("Tautan undangan")} subtitle={t("Kirim ke temanmu sekarang. Tautan ini tidak tampil lagi setelah kamu pindah layar.")}>
        {url && (
          <div className="flex flex-col gap-4">
            <p ref={linkRef} className="well rounded-control px-4 py-3 font-semibold wrap-anywhere select-all">{url}</p>
            {isManual && <p role="alert" className="text-danger">{t("Belum tersalin. Tautannya sudah terpilih, salin manual.")}</p>}
            {"share" in navigator && <Button variant="utama" onClick={() => share(url)}><Share2 aria-hidden size={20} className="mr-2 inline align-[-.2em]" />{t("Bagikan")}</Button>}
            <Button variant={"share" in navigator ? "biasa" : "utama"} onClick={() => copy(url)}><Copy aria-hidden size={20} className="mr-2 inline align-[-.2em]" />{t("Salin")}</Button>
          </div>
        )}
      </Sheet>
    </>
  );
}
