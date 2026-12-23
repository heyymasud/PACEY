"use client";

import { useState } from "react";
import { useLoad } from "@/shared/lib";
import { LoadError, StaleNotice } from "@/shared/ui";
import { fetchMemories, type MemoryCategory } from "../api/memory-api";
import { MemoryRow } from "./MemoryRow";

const CATEGORIES: { value: MemoryCategory; title: string }[] = [
  { value: "cedera", title: "Cedera dan keluhan" },
  { value: "preferensi", title: "Preferensi latihan" },
  { value: "jadwal", title: "Jadwal" },
  { value: "event", title: "Event" },
  { value: "sepeda_perangkat", title: "Sepeda dan perangkat" },
  { value: "ringkasan", title: "Obrolan penting" },
];

export function MemoriesView() {
  const { data, error, stale, refresh, retry } = useLoad(fetchMemories);
  const [notice, setNotice] = useState("");
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <div role="status" aria-label="Memuat" className="h-48 border border-rule bg-field" />;
  async function onDone(message: string) {
    setNotice(message);
    if (await refresh()) document.querySelector("h1")?.focus(); // barisnya berubah atau hilang bersama tombolnya
  }
  return (
    <div className="flex flex-col gap-6">
      <p role="status" className={notice ? "border-2 border-ink bg-field px-4 py-3 text-lg font-semibold" : "sr-only"}>{notice}</p>
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      {data.memories.length === 0 && <p className="border border-rule bg-field px-4 py-3 text-lg">Belum ada yang diingat. Coach menyimpan hal penting dari obrolan, misalnya cedera atau hari yang tidak bisa.</p>}
      {CATEGORIES.map(({ value, title }) => ({ value, title, items: data.memories.filter(({ category }) => category === value) })).filter(({ items }) => items.length > 0).map(({ value, title, items }) => (
        <section key={value} aria-labelledby={`judul-${value}`} className="border border-rule bg-field">
          <h2 id={`judul-${value}`} className="px-4 py-3 font-data text-2xl font-semibold">{title}</h2>
          <ul>{items.map((memory) => <MemoryRow key={`${memory.id}-${memory.updatedAt}`} memory={memory} onDone={onDone} />)}</ul>
        </section>
      ))}
    </div>
  );
}
