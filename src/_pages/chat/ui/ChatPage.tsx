import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS, TITLE_CLASS } from "@/shared/ui";
import { ChatView } from "./ChatView";

export const chatMetadata = { title: "Coach — PACEY" };

export function ChatPage() {
  return (
    <>
      <h1 className={TITLE_CLASS}>Coach</h1>
      <Link href={ROUTES.memories} className={`mt-1 ${LINK_CLASS} text-lg`}>Yang coach ingat</Link>
      <Suspense><ChatView /></Suspense>
    </>
  );
}
