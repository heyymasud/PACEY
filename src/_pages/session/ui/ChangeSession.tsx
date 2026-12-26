"use client";

import { CalendarArrowDown, Repeat2 } from "lucide-react";
import { useState } from "react";
import { moveSession } from "@/features/move-session";
import { useSubmit } from "@/shared/lib";
import { ActionSheet, ChoiceField, FormActions, MoreButton, Sheet } from "@/shared/ui";
import { requestReplacement } from "../api/session-api";
import { describeMove } from "../lib/texts";
import type { ReplaceCard, ReplaceReason, SessionDetail } from "../model/types";
import { useT } from "@/shared/i18n";

type OnChanged = (message: string, nextId?: string) => Promise<void>;

const REASONS: { value: ReplaceReason; label: string; help: string }[] = [
  { value: "capek", label: "Badan capek", help: "Diganti yang lebih ringan" },
  { value: "waktu", label: "Waktunya sempit", help: "Diganti yang lebih singkat" },
  { value: "nyeri", label: "Ada yang nyeri", help: "Diganti istirahat" },
];

function MoveForm({ detail: { session, moveOptions }, onMoved }: { detail: SessionDetail; onMoved: (message: string) => Promise<void> }) {
  const t = useT();
  const [picked, setPicked] = useState<string[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    const option = moveOptions.find(({ date }) => date === picked[0]);
    if (!option) throw new Error(t("Pilih harinya dulu."));
    await moveSession(session.id, option.date);
    await onMoved(t("Sesi digeser ke {label}.", { label: describeMove(t, option).label }));
  });
  if (moveOptions.length === 0) return <p>{t("Tidak ada hari lain yang tersisa di minggu ini.")}</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <ChoiceField legend={t("Geser ke hari apa?")} hideLegend options={moveOptions.map((option) => ({ value: option.date, ...describeMove(t, option) }))} value={picked} onChange={setPicked} />
      <FormActions submitLabel={t("Geser sesi")} pendingLabel={t("Menggeser…")} failTitle={t("Belum bisa digeser")} pending={pending} message={message} />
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
    <form onSubmit={submit} className="flex flex-col gap-5">
      <ChoiceField legend={t("Kenapa mau diganti?")} hideLegend options={REASONS} value={reason} onChange={setReason} />
      <FormActions submitLabel={t("Minta usulan")} pendingLabel={t("Mencari pengganti…")} failTitle={t("Belum bisa diganti")} pending={pending} message={message} />
    </form>
  );
}

/** Tombol titik tiga: geser atau ganti sesi (FR-PRG-06/07). Usulan penggantinya tampil di halaman untuk diputuskan. */
export function ChangeSession({ detail, name, onChanged, onProposed }: { detail: SessionDetail; name: string; onChanged: OnChanged; onProposed: (card: ReplaceCard) => void }) {
  const t = useT();
  const [open, setOpen] = useState<"aksi" | "geser" | "ganti" | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <MoreButton label={t("Ubah sesi")} onClick={() => setOpen("aksi")} />
      <ActionSheet
        open={open === "aksi"} onClose={close} title={t("Ubah sesi")} subtitle={name}
        actions={[
          { icon: CalendarArrowDown, label: t("Geser ke hari lain"), detail: t("Sesinya tetap, harinya pindah"), onSelect: () => setOpen("geser") },
          { icon: Repeat2, label: t("Ganti sesi"), detail: t("Coach mengusulkan penggantinya"), onSelect: () => setOpen("ganti") },
        ]}
      />
      <Sheet open={open === "geser"} onClose={close} isForm title={t("Geser ke hari apa?")} subtitle={name}><MoveForm detail={detail} onMoved={async (message) => { close(); await onChanged(message); }} /></Sheet>
      <Sheet open={open === "ganti"} onClose={close} isForm title={t("Kenapa mau diganti?")} subtitle={name}><ReplaceForm sessionId={detail.session.id} onProposed={(card) => { close(); onProposed(card); }} /></Sheet>
    </>
  );
}
