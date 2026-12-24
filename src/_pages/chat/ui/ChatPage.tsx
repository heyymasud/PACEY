import { Suspense } from "react";
import { ChatHeader } from "./ChatHeader";
import { ChatView } from "./ChatView";

export const chatMetadata = { title: "Coach — PACEY" };

export function ChatPage() {
  return <Suspense fallback={<ChatHeader />}><ChatView /></Suspense>;
}
