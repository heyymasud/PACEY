"use client";

import { useState } from "react";
import { fetchFuelItems, type FuelItem, type FuelItems } from "@/entities/fuel-item";
import { EXTERNAL_URLS } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { LINK_CLASS, LoadError, StatusBanner, TextField } from "@/shared/ui";
import { KINDS } from "../config/kinds";
import { itemOptions } from "../lib/item-options";
import type { SaveStatus } from "../lib/stock-saver";
import { useStock } from "../model/use-stock";
import { AddItemForm } from "./AddItemForm";
import { StockGroup } from "./StockGroup";

type Kind = FuelItem["kind"];
type StockListProps = { data: FuelItems; opened: Kind[]; onOpened: (update: (opened: Kind[]) => Kind[]) => void };

/** Di atas bilah navigasi HP. Toast berhasil melayang supaya daftar tidak bergeser, dan tidak menghalangi ketukan. */
function toastClass(status: SaveStatus | null): string {
  if (!status) return "sr-only";
  if (status.failed) return "sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] border border-danger bg-field px-4 py-3 text-lg text-danger lg:bottom-4";
  return "pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 border border-ground bg-ink px-4 py-3 text-lg font-semibold text-ground lg:bottom-4";
}

function StockList({ data: { items, needs }, opened, onOpened }: StockListProps) {
  const [query, setQuery] = useState("");
  const { stock, status, change } = useStock(items.filter(({ inStock }) => inStock).map(({ id }) => id));
  const keyword = query.trim();
  const searching = keyword !== "";
  const groups = KINDS.map(({ value, label }) => ({ kind: value, legend: label, options: itemOptions(items, value, query, needs) })).filter(({ options }) => options.length > 0);
  return (
    <div className="flex flex-col gap-6">
      <TextField label="Cari" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
      {stock.length === 0 && <p className="text-lg">Belum ada yang dicentang. Rencana memakai contoh dari daftar.</p>}
      <div className="flex flex-col gap-3">
        {groups.map(({ kind, legend, options }) => (
          // Kunci memuat kata kunci: tiap pencarian membuka lagi semua yang cocok, dan menghapusnya mengembalikan pilihan buka/tutup semula.
          <StockGroup
            key={`${kind}-${keyword}`} legend={legend} options={options} stock={stock} searching={searching} onChange={change}
            open={searching || opened.includes(kind)}
            onToggle={(open) => { if (!searching) onOpened((kinds) => [...kinds.filter((other) => other !== kind), ...(open ? [kind] : [])]); }}
          />
        ))}
      </div>
      <p role="status" className="sr-only">{searching && `${groups.reduce((sum, { options }) => sum + options.length, 0) || "Tidak ada"} item cocok`}</p>
      {groups.length === 0 && <p className="text-lg">Tidak ada “{keyword}”. Tambahkan sendiri dari labelnya di bawah.</p>}
      <p role="status" className={toastClass(status)}>{status?.text}</p>
    </div>
  );
}

export function StockView() {
  const { data, error, reload, retry } = useLoad(fetchFuelItems);
  // Di sini, bukan di StockList: tidak ikut tertutup saat daftar dimuat ulang setelah menambah item.
  const [opened, setOpened] = useState<Kind[]>([]);
  // Juga saat muat ulang gagal: daftar lama tidak memuat item baru, dan centang berikutnya akan mengeluarkannya dari stok.
  if (error) return <LoadError message={error.message} onRetry={retry} />;
  if (!data) return <div role="status" aria-label="Memuat" className="h-96 border border-rule bg-field" />;
  return (
    <div className="flex flex-col gap-8">
      {data.medical && <StatusBanner tone="perhatian" title="Rencana karbo dimatikan">Kamu mencatat kondisi medis di skrining. Ikuti saran dokter atau ahli gizi untuk makan saat ride.</StatusBanner>}
      {/* Item baru = daftar baru: urutan dan centang dibaca ulang dari server. */}
      <StockList key={data.items.map(({ id }) => id).join()} data={data} opened={opened} onOpened={setOpened} />
      {data.hiddenCount > 0 && <p className="max-w-prose text-base text-muted">{data.hiddenCount} item disembunyikan karena alergi atau pantanganmu, atau karena bahannya tidak bisa dipastikan.</p>}
      <AddItemForm needs={data.needs} onAdded={() => reload().catch(retry)} />
      <p className="text-base text-muted">Sumber angka: <a href={EXTERNAL_URLS.tkpi} target="_blank" rel="noreferrer" className={LINK_CLASS}>TKPI Kementerian Kesehatan</a> dan label produk.</p>
    </div>
  );
}
