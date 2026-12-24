import { AlertTriangle, CircleX, Info, Lock, OctagonAlert } from "lucide-react";
import type { ReactNode } from "react";

/** Makin gawat makin penuh: kaca berikon warna, lalu blok jingga, lalu blok merah. Selalu ikon + kata (NFR-ACC-02). */
const TONES = {
  info: { icon: Info, box: "glass", disc: "accent-fill" },
  perhatian: { icon: AlertTriangle, box: "glass", disc: "warn-block" },
  terkunci: { icon: Lock, box: "glass", disc: "warn-block" },
  istirahat: { icon: OctagonAlert, box: "warn-block rounded-card", disc: "key" },
  bahaya: { icon: OctagonAlert, box: "alarm-block rounded-card", disc: "key" },
  galat: { icon: CircleX, box: "glass", disc: "alarm-block" },
} as const;

type StatusBannerProps = { tone: keyof typeof TONES; title: string; children?: ReactNode; action?: ReactNode };

export function StatusBanner({ tone, title, children, action }: StatusBannerProps) {
  const { icon: Icon, box, disc } = TONES[tone];
  return (
    <div role={tone === "galat" || tone === "bahaya" ? "alert" : undefined} className={`p-5 wrap-anywhere ${box}`}>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
        <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full ${disc}`}><Icon size={25} strokeWidth={2.4} /></span>
        <p className={`min-w-[min(100%,9rem)] flex-1 leading-tight font-extrabold tracking-tight ${tone === "bahaya" ? "text-3xl" : "text-xl"}`}>{title}</p>
      </div>
      {children && <div className="mt-3 max-w-prose text-base">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
