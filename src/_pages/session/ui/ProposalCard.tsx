"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { decideCard } from "../api/session-api";
import { describeSession } from "../lib/texts";
import type { ReplaceCard } from "../model/types";

type ProposalCardProps = { card: ReplaceCard; onClosed: () => void; onChanged: (message: string, nextId?: string) => Promise<void> };

/** Kartu aksi "ganti sesi": program baru berubah setelah Setuju (BR-PRG-14). */
export function ProposalCard({ card: { id, payload: { from, to } }, onClosed, onChanged }: ProposalCardProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Kartu menggantikan formulir yang tadi terfokus.
  useEffect(() => { if (document.activeElement === document.body) titleRef.current?.focus(); }, []);

  const accept = useSubmit(async () => {
    const decision = await decideCard(id, "accept");
    if (decision.status === "accepted") return onChanged(`Sesi diganti: ${describeSession(to)}.`, decision.sessionId);
    onClosed();
    await onChanged("Programmu sudah berubah, jadi usulan itu tidak berlaku lagi. Minta usulan baru.");
  });
  const reject = useSubmit(async () => {
    await decideCard(id, "reject");
    onClosed();
    await onChanged("Usulan ditolak. Sesimu tetap.");
  });
  const busy = accept.pending || reject.pending;
  const message = accept.message ?? reject.message;

  return (
    <section className="border-2 border-ink bg-field px-4 py-4">
      <h2 ref={titleRef} tabIndex={-1} className="font-data text-2xl font-semibold outline-none">Usulan pengganti</h2>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-data text-3xl leading-tight font-bold">
        <span className="text-muted">{describeSession(from)}</span>
        <ArrowRight role="img" aria-label="menjadi" size={28} className="shrink-0" />
        <span>{describeSession(to)}</span>
      </p>
      <p className="mt-2 max-w-prose text-lg">{to.explanation}</p>
      {message && <p role="alert" className="mt-3 text-danger">{message}</p>}
      <div className="mt-4 flex flex-col items-start gap-2">
        <Button variant="utama" onClick={accept.submit} disabled={busy} pendingLabel={accept.pending && "Mengganti…"}>Setuju</Button>
        <Button variant="teks" onClick={reject.submit} disabled={busy} pendingLabel={reject.pending && "Menolak…"}>Tolak, tetap sesi ini</Button>
      </div>
    </section>
  );
}
