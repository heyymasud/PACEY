"use client";

import { ArrowRight } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { ApiError } from "@/shared/api";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { decideCard } from "../api/decide-card";
import { useT } from "@/shared/i18n";

const CONFLICT = 409;

type DecisionCardProps = {
  cardId: string;
  title: string;
  from: ReactNode;
  to: ReactNode;
  reason: string;
  /** Larangan di atas usulannya: ikon di samping judul, lalu alasannya. */
  warning?: { icon: ReactNode; detail: string | null };
  rejectLabel: string;
  /** Di dalam gelembung obrolan: tanpa kartu sendiri, "dari" dan "menjadi" sebagai dua baris. */
  rows?: { toLabel: string; fromPicture?: ReactNode; toPicture?: ReactNode; /** Barisnya sudah menjelaskan diri. */ isTitleHidden?: boolean };
  /** true = muncul karena tombol pengguna; kartu yang sudah ada saat halaman dibuka tidak merebut fokus. */
  takesFocus?: boolean;
  /** Tanpa id = usulannya bukan soal satu sesi. */
  onAccepted: (sessionId?: string) => Promise<void>;
  onRejected: () => Promise<void>;
  /** Program sudah berubah sejak usulan dibuat; tidak ada yang diterapkan. */
  onInvalid: () => Promise<void>;
};

function ChangeRow({ label, value, picture, isResult = false }: { label: string; value: ReactNode; picture?: ReactNode; isResult?: boolean }) {
  return (
    <div className={`flex min-h-14 flex-wrap items-center gap-x-2 rounded-control px-3.5 py-2 ${isResult ? "picked" : "well"}`}>
      <dt className="w-17 shrink-0 text-sm text-muted">{label}</dt>
      <dd className="flex min-w-[min(100%,8.5rem)] flex-1 items-center justify-between gap-2 text-base font-bold text-ink">{value}{picture}</dd>
    </div>
  );
}

/** Satu usulan, dua tombol: program baru berubah setelah Setuju (BR-PRG-14, BR-WEA-03). */
export function DecisionCard({ cardId, title, from, to, reason, warning, rejectLabel, rows, takesFocus = false, onAccepted, onRejected, onInvalid }: DecisionCardProps) {
  const t = useT();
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

  const error = message && <p role="alert" className="text-danger">{message}</p>;
  const acceptButton = <Button variant="utama" onClick={accept.submit} disabled={busy} pendingLabel={accept.pending && t("Mengubah…")}>{t("Setuju")}</Button>;
  const rejectButton = <Button variant={rows ? "biasa" : "teks"} onClick={reject.submit} disabled={busy} pendingLabel={reject.pending && t("Menyimpan…")}>{rejectLabel}</Button>;

  if (rows) return (
    <section className="flex flex-col gap-3">
      <h3 ref={titleRef} tabIndex={-1} className={rows.isTitleHidden ? "sr-only" : "type-heading outline-none"}>{title}</h3>
      <dl className="flex flex-col gap-2">
        <ChangeRow label={t("Dari")} value={from} picture={rows.fromPicture} />
        <ChangeRow label={rows.toLabel} value={to} picture={rows.toPicture} isResult />
      </dl>
      <p className="max-w-prose text-base">{reason}</p>
      {error}
      <div className="flex flex-wrap items-center gap-3"><div className="min-w-[min(100%,8rem)] flex-1">{acceptButton}</div>{rejectButton}</div>
    </section>
  );
  return (
    <section className="glass p-5">
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
        {warning?.icon}
        <h2 ref={titleRef} tabIndex={-1} className="min-w-[min(100%,9rem)] flex-1 type-heading outline-none">{title}</h2>
      </div>
      {warning?.detail && <p className="mt-2 max-w-prose text-base">{warning.detail}</p>}
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl leading-tight font-bold tracking-tight">
        <span className="text-muted">{from}</span>
        <ArrowRight role="img" aria-label={t("menjadi")} size={28} className="shrink-0" />
        <span>{to}</span>
      </p>
      <p className="mt-2 max-w-prose text-base">{reason}</p>
      {error && <div className="mt-3">{error}</div>}
      <div className="mt-4 flex flex-col items-start gap-2">
        {acceptButton}
        {rejectButton}
      </div>
    </section>
  );
}
