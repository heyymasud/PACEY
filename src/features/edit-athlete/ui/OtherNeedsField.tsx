"use client";

import { useRef } from "react";
import { Button, LABEL_CLASS, TextField } from "@/shared/ui";
import { addOthers } from "../lib/food-lists";
import { useT } from "@/shared/i18n";

type OtherNeedsFieldProps = { items: string[]; draft: string; onItems: (items: string[]) => void; onDraft: (draft: string) => void; error?: string };

/** Alergi atau pantangan di luar pilihan tetap, ditambah satu per satu. */
export function OtherNeedsField({ items, draft, onItems, onDraft, error }: OtherNeedsFieldProps) {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  function add() {
    onItems(addOthers(items, draft));
    onDraft("");
    inputRef.current?.focus();
  }
  function remove(item: string) {
    onItems(items.filter((other) => other !== item));
    inputRef.current?.focus();
  }
  return (
    <div role="group" aria-label={t("Alergi atau pantangan lain")} className="flex flex-col items-start gap-3">
      <p className={LABEL_CLASS}>{t("Alergi atau pantangan lain")}</p>
      {items.length > 0 && (
        <ul className="well w-full rounded-control">
          {items.map((item) => (
            <li key={item} className="flex min-h-12 items-center justify-between gap-3 border-rule px-4 not-first:border-t">
              <span className="min-w-0 text-lg font-semibold wrap-anywhere">{item}</span>
              <Button variant="teks" onClick={() => remove(item)} aria-label={t("Hapus {item}", { item })}>{t("Hapus")}</Button>
            </li>
          ))}
        </ul>
      )}
      <div className="w-full">
        <TextField
          ref={inputRef} label={t("Ketik satu, mis. kiwi (boleh kosong)")} value={draft} maxLength={60} autoComplete="off" enterKeyHint="done" error={error}
          help={t("Hanya dicocokkan dengan nama bahan. Tetap cek sendiri bahannya.")}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || draft.trim() === "") return;
            event.preventDefault(); // Enter menambah isian, bukan mengirim formulir
            add();
          }}
        />
      </div>
      <Button onClick={add} disabled={draft.trim() === ""}>{t("Tambah")}</Button>
    </div>
  );
}
