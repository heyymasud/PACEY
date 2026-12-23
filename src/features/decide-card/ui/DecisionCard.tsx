"use client";

import { ArrowRight } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { ApiError } from "@/shared/api";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { decideCard } from "../api/decide-card";

const CONFLICT = 409;

type DecisionCardProps = {
  cardId: string;
  title: string;
  from: ReactNode;
  to: ReactNode;
  reason: string;
  rejectLabel: string;
  /** true = muncul karena tombol pengguna; kartu yang sudah ada saat halaman dibuka tidak merebut fokus. */
  takesFocus?: boolean;
  /** Tanpa id = usulannya bukan soal satu sesi. */
  onAccepted: (sessionId?: string) => Promise<void>;
  onRejected: () => Promise<void>;
  /** Program sudah berubah sejak usulan dibuat; tidak ada yang diterapkan. */
  onInvalid: () => Promise<void>;
};

/** Satu usulan, dua tombol: program baru berubah setelah Setuju (BR-PRG-14, BR-WEA-03). */
export function DecisionCard({ cardId, title, from, to, reason, rejectLabel, takesFocus = false, onAccepted, onRejected, onInvalid }: DecisionCardProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Kartu ini menggantikan formulir yang tadi terfokus.
  useEffect(() => { if (takesFocus && document.activeElement === document.body) titleRef.current?.focus(); }, [takesFocus]);

  /** 409 = kartunya sudah diputuskan, diganti, atau kedaluwarsa. */
  const decide = (choice: "accept" | "reject") => decideCard(cardId, choice).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === CONFLICT) return { status: "invalid" as const };
    throw error;
  });
  const accept = useSubmit(async () => {
    const decision = await decide("accept");
    await (decision.status === "accepted" ? onAccepted(decision.sessionId ?? undefined) : onInvalid());
  });
  const reject = useSubmit(async () => {
    const decision = await decide("reject");
    await (decision.status === "rejected" ? onRejected() : onInvalid());
  });
  const busy = accept.pending || reject.pending;
  const message = accept.message ?? reject.message;

  return (
    <section className="border-2 border-ink bg-field px-4 py-4">
      <h2 ref={titleRef} tabIndex={-1} className="font-data text-2xl font-semibold outline-none">{title}</h2>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-data text-3xl leading-tight font-bold">
        <span className="text-muted">{from}</span>
        <ArrowRight role="img" aria-label="menjadi" size={28} className="shrink-0" />
        <span>{to}</span>
      </p>
      <p className="mt-2 max-w-prose text-lg">{reason}</p>
      {message && <p role="alert" className="mt-3 text-danger">{message}</p>}
      <div className="mt-4 flex flex-col items-start gap-2">
        <Button variant="utama" onClick={accept.submit} disabled={busy} pendingLabel={accept.pending && "Mengubah…"}>Setuju</Button>
        <Button variant="teks" onClick={reject.submit} disabled={busy} pendingLabel={reject.pending && "Menyimpan…"}>{rejectLabel}</Button>
      </div>
    </section>
  );
}
