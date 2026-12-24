import { localDay } from "@/entities/training-day";
import type { Message } from "../model/types";

export type DayGroup = { /** "YYYY-MM-DD" menurut jam HP. */ day: string; messages: Message[] };

export function groupByDay(messages: Message[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const message of messages) {
    const day = localDay(new Date(message.createdAt));
    // Jawaban memakai waktu pertanyaannya, jadi urutannya bisa mundur sehari di sekitar tengah malam.
    const known = groups.find((group) => group.day === day);
    if (known) known.messages.push(message);
    else groups.push({ day, messages: [message] });
  }
  return groups;
}
