"use client";

import { Phone } from "lucide-react";
import { useEffect, useRef } from "react";
import { EXTERNAL_URLS } from "@/shared/config";
import { StatusBanner } from "@/shared/ui";

const NUMBERS = [{ number: "112", name: "Darurat" }, { number: "119", name: "Ambulans" }] as const;

/** Bendera merah (BR-SAF-03): tidak bisa ditutup atau diabaikan. */
export function RedFlagPanel({ takesFocus = false }: { takesFocus?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!takesFocus) return;
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [takesFocus]);
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      <StatusBanner tone="bahaya" title="Hentikan latihan sekarang">
        <p className="text-lg">Gejala yang kamu laporkan perlu diperiksa segera.</p>
        <ul className="my-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
          {NUMBERS.map(({ number, name }) => (
            <li key={number}>
              <a href={EXTERNAL_URLS.emergency[number]} aria-label={`Telepon ${number}, ${name.toLowerCase()}`} className="flex min-h-20 flex-col items-center justify-center border-2 border-ground bg-ground px-3 py-2 text-ink hover:underline active:translate-y-px">
                <span className="flex items-center gap-2 font-data text-4xl leading-none font-bold"><Phone aria-hidden size={26} />{number}</span>
                <span className="mt-1 text-base font-semibold">{name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="text-lg">Jangan gowes sendirian atau menyetir. Minta orang di dekatmu menemani.</p>
        <p className="mt-2 text-lg">Programmu dikunci sampai dokter mengizinkan.</p>
      </StatusBanner>
    </div>
  );
}
