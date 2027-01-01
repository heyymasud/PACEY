"use client";

import { Check, Info, TriangleAlert, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dismissToast, readToast, subscribeToast, type Toast } from "../lib";
import { useT } from "../i18n";

/** Cukup untuk membaca teksnya; berhenti dihitung selama disorot atau difokus. */
const MIN_VISIBLE_MS = 4500;
const MS_PER_LETTER = 70;
const ANNOUNCE_AFTER_MS = 100;
const TONES = {
  berhasil: { icon: Check, disc: "accent-fill" },
  info: { icon: Info, disc: "accent-fill" },
  gagal: { icon: TriangleAlert, disc: "alarm-block" },
} as const;

function ToastCard({ toast }: { toast: Toast }) {
  const t = useT();
  const { id, text, tone, action } = toast;
  const [isHeld, setIsHeld] = useState(false);
  const isFailure = tone === "gagal";
  useEffect(() => {
    if (isFailure || isHeld) return;
    const timer = setTimeout(() => dismissToast(id), Math.max(MIN_VISIBLE_MS, text.length * MS_PER_LETTER));
    return () => clearTimeout(timer);
  }, [id, text, isFailure, isHeld]);
  const { icon: Icon, disc } = TONES[tone];
  // Ikon, X, dan jaraknya dalam px: dengan huruf browser 200%, lebarnya untuk teks, bukan satu huruf per baris.
  return (
    <div onPointerEnter={() => setIsHeld(true)} onPointerLeave={() => setIsHeld(false)} onFocus={() => setIsHeld(true)} onBlur={() => setIsHeld(false)} className="toast-in bar pointer-events-auto flex w-max max-w-full items-center gap-[12px] rounded-card py-[8px] pr-[8px] pl-[10px] text-ink">
      <span aria-hidden className={`grid size-[36px] shrink-0 place-items-center rounded-full ${disc}`}><Icon size={19} strokeWidth={2.8} /></span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
        <p aria-hidden className="min-w-0 flex-[1_1_8rem] py-1 text-base leading-snug font-semibold wrap-anywhere">{text}</p>
        {action && <button type="button" onClick={() => { dismissToast(id); action.onAction(); }} className="min-h-11 shrink-0 rounded-full px-3 text-base font-bold text-mark hover:bg-ink/5">{action.label}</button>}
      </div>
      <button type="button" aria-label={t("Tutup pemberitahuan")} onClick={() => dismissToast(id)} className="grid size-[44px] shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"><X aria-hidden size={18} strokeWidth={2.4} /></button>
    </div>
  );
}

/** Satu-satunya tempat toast; dipasang di RootLayout supaya onboarding dan persetujuan ikut memakainya. */
export function Toaster() {
  const toast = useSyncExternalStore(subscribeToast, readToast, () => null);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  // Di luar dialog modal semuanya mati bagi ketukan dan pembaca layar, jadi toast dipindah ke dalam dialog teratas dan kembali saat dialognya tertutup.
  useEffect(() => {
    if (!toast) return;
    const host = ref.current;
    const status = statusRef.current;
    if (!host || !status) return;
    const dialog = [...document.querySelectorAll("dialog:modal")].at(-1);
    const placeIn = (parent: Element) => { parent.append(host); host.showPopover?.(); };
    const leave = () => placeIn(document.body);
    // Di lembar: sebaris di bawah judulnya, bukan melayang, supaya tidak menutupi pilihan di dasar layar.
    const sheetContent = dialog?.querySelector(":scope > [data-scroll]");
    if (sheetContent) sheetContent.before(host);
    else placeIn(dialog ?? document.body);
    dialog?.addEventListener("close", leave);
    // Pindah halaman mencabut dialog tanpa `close`.
    const watcher = new MutationObserver(() => { if (!host.isConnected) leave(); });
    watcher.observe(document.body, { childList: true });
    // Diisi setelah wadahnya tampil, supaya pembaca layar menangkap perubahannya.
    const timer = setTimeout(() => { status.textContent = toast.text; }, ANNOUNCE_AFTER_MS);
    return () => {
      clearTimeout(timer);
      watcher.disconnect();
      status.textContent = "";
      dialog?.removeEventListener("close", leave);
      host.hidePopover?.();
      document.body.append(host);
    };
  }, [toast]);
  // "Coba lagi" milik layar yang sudah ditinggalkan tidak ikut pindah halaman; kabar berhasil boleh.
  useEffect(() => { if (readToast()?.tone === "gagal") dismissToast(); }, [pathname]);
  return (
    <div ref={ref} popover="manual" className="toast-spot">
      <p ref={statusRef} role="status" className="sr-only" />
      {toast && <ToastCard key={toast.id} toast={toast} />}
    </div>
  );
}
