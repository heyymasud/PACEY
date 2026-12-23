import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS, TITLE_CLASS } from "@/shared/ui";
import { MemoriesView } from "./MemoriesView";

export const memoriesMetadata = { title: "Yang coach ingat — PACEY" };

export function MemoriesPage() {
  return (
    <>
      <Link href={ROUTES.chat} className={`${LINK_CLASS} gap-1 text-base`}><ArrowLeft aria-hidden size={20} />Coach</Link>
      <h1 tabIndex={-1} className={`mt-2 mb-6 outline-none ${TITLE_CLASS}`}>Yang coach ingat tentang kamu</h1>
      <MemoriesView />
    </>
  );
}
