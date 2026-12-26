"use client";

import { ChevronDown } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { TextField } from "@/shared/ui";
import { birthYears, matchYears } from "../lib/birth-years";
import { useT } from "@/shared/i18n";

const YEARS = birthYears(new Date().getFullYear());

type BirthYearFieldProps = { value: string; onChange: (value: string) => void; error?: string };

/** Tahun lahir: ketik untuk menyaring, atau pilih dari daftar (pola combobox ARIA). */
export function BirthYearField({ value, onChange, error }: BirthYearFieldProps) {
  const t = useT();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const matches = matchYears(YEARS, value);
  const expanded = open && matches.length > 0;

  useEffect(() => { if (expanded) activeRef.current?.scrollIntoView({ block: "nearest" }); }, [active, expanded]);

  function show() {
    setOpen(true);
    setActive(YEARS.includes(value) ? value : null);
  }
  function choose(year: string) {
    onChange(year);
    setOpen(false);
  }
  function type(text: string) {
    onChange(text);
    setActive(null);
    setOpen(!YEARS.includes(text));
  }
  function handleKey(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!expanded) return show();
      const index = active ? matches.indexOf(active) : -1;
      const next = event.key === "ArrowDown" ? index + 1 : Math.max(index - 1, 0);
      setActive(matches[Math.min(next, matches.length - 1)] ?? null);
    } else if (event.key === "Enter" && expanded && active) {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape" && expanded) {
      event.preventDefault(); // hanya daftarnya yang menutup, bukan lembarnya
      setOpen(false);
    }
  }

  return (
    <div className="relative mb-3">
      <TextField
        ref={inputRef} label={t("Tahun lahir")} help={t("Ketik atau pilih. PACEY untuk usia 18 tahun ke atas.")} error={error}
        inputMode="numeric" autoComplete="off" value={value} onChange={(e) => type(e.target.value)}
        onClick={show} onBlur={() => setOpen(false)} onKeyDown={handleKey}
        role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={listId} aria-activedescendant={expanded && active ? `${listId}-${active}` : undefined}
        trailing={
          <button
            type="button" tabIndex={-1} aria-label={t("Pilihan tahun lahir")} className="flex size-11 items-center justify-center text-muted hover:text-ink"
            onMouseDown={(e) => e.preventDefault()} onClick={() => { inputRef.current?.focus(); if (expanded) setOpen(false); else show(); }}
          >
            <ChevronDown aria-hidden className="size-6" />
          </button>
        }
      />
      {/* key: saringan baru mulai dari atas, bukan dari posisi gulir lama. */}
      <ul key={value} id={listId} role="listbox" aria-label={t("Tahun lahir")} hidden={!expanded} className="absolute inset-x-0 top-full z-10 mt-1 max-h-64 overflow-y-auto bar rounded-control">
        {expanded && matches.map((year) => (
          <li
            key={year} id={`${listId}-${year}`} ref={year === active ? activeRef : undefined} role="option" aria-selected={year === active}
            onMouseDown={(e) => e.preventDefault()} onClick={() => choose(year)}
            className="flex min-h-11 cursor-pointer items-center px-4 text-lg leading-tight font-bold aria-selected:bg-accent aria-selected:text-on-accent"
          >
            {year}
          </li>
        ))}
      </ul>
    </div>
  );
}
