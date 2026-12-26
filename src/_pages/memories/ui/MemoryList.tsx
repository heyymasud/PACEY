"use client";

import { Bandage, Bike, CalendarDays, Flag, type LucideIcon, MessageCircle, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";
import { ApiError } from "@/shared/api";
import { useSubmit } from "@/shared/lib";
import { ActionSheet, ConfirmDialog, FormActions, ListGroup, ListRow, Sheet, TextField } from "@/shared/ui";
import { correctMemory, deleteMemory, type Memory, type MemoryCategory } from "../api/memory-api";
import { type T, useT } from "@/shared/i18n";

const CATEGORIES: Record<MemoryCategory, { icon: LucideIcon; title: string }> = {
  cedera: { icon: Bandage, title: "Cedera dan keluhan" },
  preferensi: { icon: SlidersHorizontal, title: "Preferensi latihan" },
  jadwal: { icon: CalendarDays, title: "Jadwal" },
  event: { icon: Flag, title: "Event" },
  sepeda_perangkat: { icon: Bike, title: "Sepeda dan perangkat" },
  ringkasan: { icon: MessageCircle, title: "Obrolan penting" },
};
const ORDER = Object.keys(CATEGORIES);
const FORGET_NOTE = "Coach juga tidak lagi membaca obrolan sebelum ini.";
const describe = (t: T, { category, updatedAt }: Memory) => `${t(CATEGORIES[category].title)}, ${new Date(updatedAt).toLocaleDateString(t.locale, { day: "numeric", month: "long" })}`;

function CorrectForm({ memory: { id, content }, onDone, onClose }: { memory: Memory; onDone: (message: string) => Promise<void>; onClose: () => void }) {
  const t = useT();
  const [text, setText] = useState(content);
  const { formRef, pending, submit, message, fieldError } = useSubmit(async () => {
    if (text.trim() === content) return onClose(); // tanpa perubahan, coach tidak perlu melupakan obrolan
    await correctMemory(id, text);
    await onDone(t("Ingatan dikoreksi."));
  });
  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-4">
      <TextField label={t("Yang benar")} maxLength={200} value={text} error={fieldError("content")} onChange={(event) => setText(event.target.value)} />
      <p className="text-muted">{t(FORGET_NOTE)}</p>
      <FormActions submitLabel={t("Simpan")} pending={pending} message={message} />
    </form>
  );
}

/** Semua ingatan dalam satu daftar; menekan satu baris membuka pilihannya: koreksi atau hapus (FR-CHT-05). */
export function MemoryList({ memories, onChanged }: { memories: Memory[]; onChanged: (message: string) => Promise<void> }) {
  const t = useT();
  const [picked, setPicked] = useState<Memory | null>(null);
  const [open, setOpen] = useState<"aksi" | "koreksi" | "hapus" | null>(null);
  const close = () => setOpen(null);
  const finish = async (message: string) => { close(); await onChanged(message); };
  const sorted = memories.toSorted((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  return (
    <>
      <ListGroup>
        {sorted.map((memory) => <ListRow key={memory.id} icon={CATEGORIES[memory.category].icon} label={memory.content} detail={describe(t, memory)} onClick={() => { setPicked(memory); setOpen("aksi"); }} />)}
      </ListGroup>
      {picked && (
        <>
          <ActionSheet
            open={open === "aksi"} onClose={close} title={t("Ingatan coach")} subtitle={picked.content}
            actions={[
              { icon: Pencil, label: t("Koreksi"), detail: t("Tulis yang benar"), onSelect: () => setOpen("koreksi") },
              { icon: Trash2, label: t("Hapus"), tone: "bahaya", onSelect: () => setOpen("hapus") },
            ]}
          />
          <Sheet open={open === "koreksi"} onClose={close} isForm title={t("Koreksi ingatan")}><CorrectForm memory={picked} onDone={finish} onClose={close} /></Sheet>
          <ConfirmDialog
            open={open === "hapus"} onClose={close} title={t("Hapus ingatan ini?")} confirmLabel={t("Hapus")} pendingLabel={t("Menghapus…")} variant="bahaya"
            onConfirm={async () => {
              await deleteMemory(picked.id).catch((error: unknown) => { if (!(error instanceof ApiError && error.status === 404)) throw error; }); // sudah terhapus = berhasil
              await finish(t("Ingatan dihapus. Coach tidak akan memakainya lagi."));
            }}
          >
            <p>{t("Coach tidak akan memakainya lagi. {FORGETNOTE}", { FORGETNOTE: t(FORGET_NOTE) })}</p>
          </ConfirmDialog>
        </>
      )}
    </>
  );
}
