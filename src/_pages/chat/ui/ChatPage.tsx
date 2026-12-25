import { Suspense } from "react";
import { ChatHeader } from "./ChatHeader";
import { ChatView } from "./ChatView";
import { pageTitle } from "@/shared/i18n-rsc";

export const chatMetadata = pageTitle("Coach");

export function ChatPage() {
  return <Suspense fallback={<ChatHeader />}><ChatView /></Suspense>;
}
