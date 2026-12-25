"use client";

import { Phone } from "lucide-react";
import { EXTERNAL_URLS } from "@/shared/config";
import { useT } from "@/shared/i18n";

const NUMBERS = [{ number: "112", name: "Darurat" }, { number: "119", name: "Ambulans" }] as const;

/** Dua tombol telepon besar. `compact`: lebih pendek, supaya "Kirim laporan" tetap dekat. */
export function EmergencyNumbers({ compact = false }: { compact?: boolean }) {
  const t = useT();
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
      {NUMBERS.map(({ number, name }) => (
        <li key={number}>
          <a href={EXTERNAL_URLS.emergency[number]} aria-label={t("Telepon {number}, {name}", { number, name: t(name).toLowerCase() })} className={`key flex flex-col items-center justify-center rounded-control px-3 py-2 hover:underline active:translate-y-px ${compact ? "min-h-18" : "min-h-24"}`}>
            <span className={`flex items-center gap-2 leading-none font-extrabold tracking-tight ${compact ? "text-3xl" : "text-4xl"}`}><Phone aria-hidden size={compact ? 22 : 26} />{number}</span>
            <span className="mt-1 text-base font-semibold">{t(name)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
