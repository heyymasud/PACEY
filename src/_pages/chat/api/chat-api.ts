import { apiFetch, apiStream } from "@/shared/api";
import type { ChatEvent, MessagePage } from "../model/types";

export const fetchMessages = (before?: string) => apiFetch<MessagePage>(`/api/chat/messages${before ? `?before=${before}` : ""}`);

type Outgoing = { message: string; contextActivityId: string | null; redFlagDenied: boolean };
export const sendMessage = (outgoing: Outgoing, onEvent: (event: ChatEvent) => void) =>
  apiStream("/api/chat", outgoing, ({ type, data }) => onEvent({ type, ...(data as object) } as ChatEvent));
