import { AlertTriangle, CircleCheck, OctagonAlert } from "lucide-react";

const ICONS = {
  aman: { icon: CircleCheck, disc: "accent-fill" },
  hati_hati: { icon: AlertTriangle, disc: "warn-block" },
  tunda: { icon: OctagonAlert, disc: "warn-block" },
} as const;

export function VerdictIcon({ level }: { level: keyof typeof ICONS }) {
  const { icon: Icon, disc } = ICONS[level];
  return <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${disc}`}><Icon size={23} strokeWidth={2.4} /></span>;
}
