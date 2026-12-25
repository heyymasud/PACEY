"use client";

import { useEffect, useRef, useState } from "react";
import { searchWilayah, type Wilayah } from "@/entities/athlete";
import { Button, ChoiceField, TextField } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const MIN_QUERY = 3;
const DEBOUNCE_MS = 300;

type SearchState = { query: string; items: Wilayah[] } | { query: string; error: string };

/** Cari kelurahan untuk prakiraan cuaca dan zona waktu; terpilih → ringkasan dengan tombol ganti. */
export function WilayahField({ value, onChange, error }: { value: Wilayah | null; onChange: (value: Wilayah | null) => void; error?: string }) {
  const t = useT();
  const [text, setText] = useState("");
  const [found, setFound] = useState<SearchState | null>(null);
  const query = text.trim();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hadValue = useRef(value !== null);

  // Pilihan dan pencarian saling menggantikan: fokus ikut pindah, tidak hilang.
  useEffect(() => {
    if (hadValue.current === (value !== null)) return;
    hadValue.current = value !== null;
    wrapperRef.current?.querySelector<HTMLElement>(value ? "button" : "input")?.focus();
  }, [value]);

  useEffect(() => {
    if (query.length < MIN_QUERY) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      searchWilayah(query, abort.signal).then(
        (items) => setFound({ query, items }),
        (reason: Error) => { if (!abort.signal.aborted) setFound({ query, error: reason.message }); },
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);

  if (value) {
    return (
      <div ref={wrapperRef} className="flex flex-wrap items-center justify-between gap-x-4 well rounded-control px-4 py-3">
        <p className="min-w-0 wrap-anywhere">
          <span className="block text-sm font-medium text-muted">{t("Kelurahan")}</span>
          <span className="block type-heading">{value.kelurahan}</span>
          <span className="block text-base text-muted">{value.kecamatan}, {value.kabkota}</span>
        </p>
        <Button variant="teks" onClick={() => onChange(null)}>{t("Ganti kelurahan")}</Button>
      </div>
    );
  }

  const current = query.length >= MIN_QUERY && found?.query === query ? found : null;
  const items = current && "items" in current ? current.items : [];
  const status = query.length < MIN_QUERY ? "" : !current ? t("Mencari…") : "error" in current ? current.error : items.length === 0 ? t("Tidak ketemu. Coba nama lain, atau tambahkan nama kotanya.") : "";
  return (
    <div ref={wrapperRef} className="flex flex-col gap-2">
      <TextField
        label={t("Cari kelurahan atau desa")} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" error={error}
        help={t("Untuk prakiraan cuaca dan zona waktu. Contoh: menteng bogor")}
      />
      <p role="status" className="text-base text-muted empty:hidden">{status}</p>
      {items.length > 0 && (
        <div className="-mx-1.5 max-h-80 overflow-y-auto p-1.5">
          <ChoiceField
            legend={t("Pilih kelurahanmu")} value={[]} onChange={([code]) => onChange(items.find((item) => item.code === code) ?? null)}
            options={items.map((item) => ({ value: item.code, label: item.kelurahan, help: `${item.kecamatan}, ${item.kabkota}` }))}
          />
        </div>
      )}
    </div>
  );
}
