import { AlertTriangle, CircleX, Info, Moon, OctagonAlert } from "lucide-react";
import type { ReactNode } from "react";

/** Tinta saja (keputusan pemilik): makin gawat makin tebal, bahaya = blok terbalik. `danger` hanya untuk galat. */
const TONES = {
  info: { icon: Info, box: "border border-rule bg-field text-ink" },
  perhatian: { icon: AlertTriangle, box: "border-2 border-ink bg-field text-ink" },
  istirahat: { icon: Moon, box: "border-4 border-ink bg-field text-ink" },
  bahaya: { icon: OctagonAlert, box: "border-4 border-ink bg-ink text-ground **:focus-visible:outline-ground" },
  galat: { icon: CircleX, box: "border border-danger bg-field text-danger" },
} as const;

type StatusBannerProps = { tone: keyof typeof TONES; title: string; children?: ReactNode; action?: ReactNode };

export function StatusBanner({ tone, title, children, action }: StatusBannerProps) {
  const { icon: Icon, box } = TONES[tone];
  return (
    <div role={tone === "galat" || tone === "bahaya" ? "alert" : undefined} className={`flex items-start gap-3 p-4 ${box}`}>
      <Icon aria-hidden size={24} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="font-data text-2xl leading-tight font-semibold">{title}</p>
        {children && <div className="mt-1 max-w-prose text-base">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
