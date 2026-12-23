import Link from "next/link";
import type { ReactNode } from "react";
import { formatShortDate } from "@/entities/training-day";
import { ROUTES } from "@/shared/config";
import { LABEL_CLASS, LINK_CLASS } from "@/shared/ui";
import type { RideContext } from "../model/types";

const HEALTH_NOTE = "Ini saran latihan, bukan diagnosis. Kalau ragu, periksa ke dokter.";

type MessageRowProps = { author: "user" | "assistant"; ride?: RideContext | null; text: string; health?: boolean; memories?: string[]; children?: ReactNode };

/** Satu baris obrolan: pengguna di latar, coach di bidang data. */
export function MessageRow({ author, ride, text, health = false, memories = [], children }: MessageRowProps) {
  return (
    <li className={`border-rule px-4 py-3 not-first:border-t ${author === "assistant" ? "bg-field" : ""}`}>
      <p className={LABEL_CLASS}>{author === "assistant" ? "Coach" : "Kamu"}{ride && ` · soal ride ${formatShortDate(ride.date)}`}</p>
      {text && <p className="mt-1 max-w-prose text-lg whitespace-pre-line">{text}</p>}
      {health && <p className="mt-2 max-w-prose text-base text-muted">{HEALTH_NOTE}</p>}
      {memories.map((memory) => <p key={memory} className="text-base text-muted">Diingat: {memory}. <Link href={ROUTES.memories} className={LINK_CLASS}>Lihat semua</Link></p>)}
      {children}
    </li>
  );
}
