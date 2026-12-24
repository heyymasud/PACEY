"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/shared/api";
import { useSubmit } from "@/shared/lib";
import { Button, TextField } from "@/shared/ui";
import { correctMemory, deleteMemory, type Memory } from "../api/memory-api";

const FORGET_NOTE = "Coach juga tidak lagi membaca obrolan sebelum ini.";
const dayMonth = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });

type EditorProps = { memory: Memory; onDone: (message: string) => Promise<void>; onCancel: () => void };

function CorrectForm({ memory: { id, content }, onDone, onCancel }: EditorProps) {
  const [text, setText] = useState(content);
  const { formRef, pending, submit, message, fieldError } = useSubmit(async () => {
    if (text.trim() === content) return onCancel(); // tanpa perubahan, coach tidak perlu melupakan obrolan
    await correctMemory(id, text);
    await onDone("Ingatan dikoreksi.");
  });
  return (
    <form ref={formRef} onSubmit={submit} className="mt-3 flex flex-col items-start gap-3">
      <div className="w-full"><TextField label="Yang benar" autoFocus maxLength={200} value={text} error={fieldError("content")} onChange={(event) => setText(event.target.value)} /></div>
      <p className="text-base text-muted">{FORGET_NOTE}</p>
      {message && <p role="alert" className="text-danger">{message}</p>}
      <div className="flex flex-wrap items-center gap-4"><Button type="submit" pendingLabel={pending && "Menyimpan…"}>Simpan</Button><Button variant="teks" onClick={onCancel}>Batal</Button></div>
    </form>
  );
}

function DeleteConfirm({ memory: { id }, onDone, onCancel }: EditorProps) {
  const titleRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => titleRef.current?.focus(), []);
  const { pending, submit, message } = useSubmit(async () => {
    await deleteMemory(id).catch((error: unknown) => { if (!(error instanceof ApiError && error.status === 404)) throw error; }); // sudah terhapus = berhasil
    await onDone("Ingatan dihapus. Coach tidak akan memakainya lagi.");
  });
  return (
    <div className="well mt-3 rounded-control p-4">
      <p ref={titleRef} tabIndex={-1} className="text-lg font-semibold outline-none">Hapus ingatan ini?</p>
      <p className="mt-1 text-base">Coach tidak akan memakainya lagi. {FORGET_NOTE}</p>
      {message && <p role="alert" className="mt-2 text-danger">{message}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-4"><Button onClick={submit} pendingLabel={pending && "Menghapus…"}>Hapus</Button><Button variant="teks" onClick={onCancel}>Batal</Button></div>
    </div>
  );
}

/** Satu ingatan: lihat, koreksi, atau hapus di tempat (FR-CHT-05). */
export function MemoryRow({ memory, onDone }: { memory: Memory; onDone: (message: string) => Promise<void> }) {
  const [mode, setMode] = useState<"pilih" | "koreksi" | "hapus" | null>(null);
  const rowRef = useRef<HTMLLIElement>(null);
  const editor = { memory, onDone, onCancel: () => { setMode(null); rowRef.current?.focus(); } };
  return (
    <li ref={rowRef} tabIndex={-1} className="border-t border-rule px-5 py-3 outline-none">
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <div className="min-w-[min(100%,10rem)] flex-1 wrap-anywhere">
          <p className="max-w-prose text-lg">{memory.content}</p>
          <p className="text-base text-muted">{dayMonth.format(new Date(memory.updatedAt))}</p>
        </div>
        {(mode === null || mode === "pilih") && <Button variant="teks" className="shrink-0" aria-expanded={mode === "pilih"} aria-label={`${mode ? "Tutup" : "Ubah"}: ${memory.content}`} onClick={() => setMode(mode ? null : "pilih")}>{mode ? "Tutup" : "Ubah"}</Button>}
      </div>
      {mode === "pilih" && (
        <div className="mt-2 flex flex-wrap gap-3 pb-1">
          <Button onClick={() => setMode("koreksi")} aria-label={`Koreksi: ${memory.content}`}>Koreksi</Button>
          <Button onClick={() => setMode("hapus")} aria-label={`Hapus: ${memory.content}`}>Hapus</Button>
        </div>
      )}
      {mode === "koreksi" && <CorrectForm {...editor} />}
      {mode === "hapus" && <DeleteConfirm {...editor} />}
    </li>
  );
}
