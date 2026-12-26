"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { clockOf, formatShortDate } from "@/entities/training-day";
import { ROUTES } from "@/shared/config";
import { INLINE_LINK_CLASS } from "@/shared/ui";
import type { RideContext } from "../model/types";
import { useT } from "@/shared/i18n";

const HEALTH_NOTE = "Ini saran latihan, bukan diagnosis. Kalau ragu, periksa ke dokter.";

const SIDES = {
  user: { name: "Kamu", bubble: "accent-fill ml-auto w-fit max-w-[85%] rounded-card rounded-br-lg", time: "" },
  assistant: { name: "Coach", bubble: "glass mr-[6%] rounded-bl-lg", time: "text-muted" },
} as const;

type MessageRowProps = {
  /** Tanpa id dan jam = belum tersimpan. */
  id?: string; createdAt?: string;
  author: keyof typeof SIDES; ride?: RideContext | null; text: string; /** Coach belum mulai menjawab. */ isWriting?: boolean; health?: boolean; memories?: string[]; children?: ReactNode;
  /** Sebaris dengan jam. */
  foot?: ReactNode;
  /** Di bawah gelembung. */
  after?: ReactNode;
};

/** Satu pesan: pengguna di kanan, coach di kiri. Pembaca layar mendengar namanya. */
export function MessageRow({ id, createdAt, author, ride, text, isWriting = false, health = false, memories = [], children, foot, after }: MessageRowProps) {
  const t = useT();
  const { name, bubble, time } = SIDES[author];
  return (
    <li data-message={id} className="wrap-anywhere">
      <div className={`flex flex-col gap-3 px-4.5 pt-3.5 pb-2.5 ${bubble}`}>
        <div>
          <span className="sr-only">{t(name)}. </span>
          {ride && <p className="text-sm font-medium">{t("Soal ride {shortDate}", { shortDate: formatShortDate(t, ride.date) })}</p>}
          {isWriting && <p className="flex min-h-7 items-center gap-1.5 text-muted"><span className="sr-only">{t("Coach sedang menulis…")}</span>{[0, 1, 2].map((dot) => <span key={dot} aria-hidden className="size-2 rounded-full bg-current motion-safe:animate-pulse" style={{ animationDelay: `${dot * 140}ms` }} />)}</p>}
          {text && <p className="max-w-prose text-base whitespace-pre-line">{text}</p>}
          {health && <p className="mt-2 max-w-prose text-base text-muted">{t(HEALTH_NOTE)}</p>}
          {memories.map((memory) => <p key={memory} className="mt-1 text-base text-muted">{t("Diingat: {memory}.", { memory })}{" "}<Link href={ROUTES.memories} className={INLINE_LINK_CLASS}>{t("Lihat semua")}</Link></p>)}
        </div>
        {children}
        {createdAt && <div className="-mt-2 flex items-end justify-between gap-3">{foot}<time dateTime={createdAt} className={`ml-auto shrink-0 text-sm font-medium ${foot ? "leading-11" : ""} ${time}`}>{clockOf(t, createdAt)}</time></div>}
      </div>
      {after && <div className="mt-3">{after}</div>}
    </li>
  );
}
