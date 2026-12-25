"use client";

import { useState } from "react";
import { moveSession } from "@/features/move-session";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField, Panel, StatusBanner } from "@/shared/ui";
import { requestReplacement } from "../api/session-api";
import { describeMove } from "../lib/texts";
import type { ReplaceCard, ReplaceReason, SessionDetail } from "../model/types";
import { ProposalCard } from "./ProposalCard";
import { useT } from "@/shared/i18n";

type OnChanged = (message: string, nextId?: string) => Promise<void>;

const REASONS: { value: ReplaceReason; label: string; help: string }[] = [
  { value: "capek", label: "Badan capek", help: "Diganti yang lebih ringan" },
  { value: "waktu", label: "Waktunya sempit", help: "Diganti yang lebih singkat" },
  { value: "nyeri", label: "Ada yang nyeri", help: "Diganti istirahat" },
];

function MoveForm({ detail: { session, moveOptions }, onChanged }: { detail: SessionDetail; onChanged: OnChanged }) {
  const t = useT();
  const [picked, setPicked] = useState<string[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    const option = moveOptions.find(({ date }) => date === picked[0]);
    if (!option) throw new Error(t("Pilih harinya dulu."));
    await moveSession(session.id, option.date);
    await onChanged(t("Sesi digeser ke {label}.", { label: describeMove(t, option).label }));
  });
  if (moveOptions.length === 0) return <p className="text-lg">{t("Tidak ada hari lain yang tersisa di minggu ini.")}</p>;
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-4">
      {message && <StatusBanner tone="galat" title={t("Belum bisa digeser")}>{message}</StatusBanner>}
      <div className="w-full"><ChoiceField legend={t("Geser ke hari apa?")} options={moveOptions.map((option) => ({ value: option.date, ...describeMove(t, option) }))} value={picked} onChange={setPicked} /></div>
      <Button type="submit" pendingLabel={pending && t("Menggeser…")}>{t("Geser sesi")}</Button>
    </form>
  );
}

function ReplaceForm({ sessionId, onProposed }: { sessionId: string; onProposed: (card: ReplaceCard) => void }) {
  const t = useT();
  const [reason, setReason] = useState<ReplaceReason[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    const [picked] = reason;
    if (!picked) throw new Error(t("Pilih alasannya dulu."));
    onProposed((await requestReplacement(sessionId, picked)).card);
  });
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-4">
      {message && <StatusBanner tone="galat" title={t("Belum bisa diganti")}>{message}</StatusBanner>}
      <div className="w-full"><ChoiceField legend={t("Kenapa mau diganti?")} options={REASONS} value={reason} onChange={setReason} /></div>
      <Button type="submit" pendingLabel={pending && t("Mencari pengganti…")}>{t("Minta usulan")}</Button>
    </form>
  );
}

/** Geser atau ganti sesi (FR-PRG-06/07). Usulan yang belum diputuskan menggantikan pilihannya. */
export function ChangeSession({ detail, onChanged }: { detail: SessionDetail; onChanged: OnChanged }) {
  const t = useT();
  const [mode, setMode] = useState<"geser" | "ganti" | null>(null);
  const [card, setCard] = useState(detail.card);
  if (card) return <ProposalCard key={card.id} card={card} takesFocus={card.id !== detail.card?.id} onClosed={() => { setCard(null); setMode(null); }} onChanged={onChanged} />;
  const toggle = (next: "geser" | "ganti") => setMode(mode === next ? null : next);
  return (
    <Panel title={t("Ubah sesi")}>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => toggle("geser")} aria-expanded={mode === "geser"}>{t("Geser")}</Button>
        <Button onClick={() => toggle("ganti")} aria-expanded={mode === "ganti"}>{t("Ganti sesi")}</Button>
      </div>
      {mode && <div className="mt-5 mb-2">{mode === "geser" ? <MoveForm detail={detail} onChanged={onChanged} /> : <ReplaceForm sessionId={detail.session.id} onProposed={setCard} />}</div>}
    </Panel>
  );
}
