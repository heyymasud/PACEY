import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS, TITLE_CLASS } from "@/shared/ui";
import { MetricsView } from "./MetricsView";

export const metricsMetadata = { title: "Ringkasan — PACEY" };

export function MetricsPage() {
  return (
    <>
      <Link href={ROUTES.settings} className={`${LINK_CLASS} gap-1 text-base`}><ArrowLeft aria-hidden size={20} />Pengaturan</Link>
      <h1 className={`mt-2 ${TITLE_CLASS}`}>Ringkasan</h1>
      <MetricsView />
    </>
  );
}
