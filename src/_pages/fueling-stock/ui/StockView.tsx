"use client";

import { useState } from "react";
import { fetchFuelItems, type FuelItems } from "@/entities/fuel-item";
import { EXTERNAL_URLS } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { ChoiceField, LINK_CLASS, LoadError, StatusBanner, TextField } from "@/shared/ui";
import { itemOptions } from "../lib/item-options";
import { useStock } from "../model/use-stock";
import { AddItemForm } from "./AddItemForm";

const KINDS = [{ kind: "makanan", legend: "Makanan" }, { kind: "produk", legend: "Produk" }] as const;

function StockList({ data: { items, needs } }: { data: FuelItems }) {
  const [query, setQuery] = useState("");
  const { stock, status, change } = useStock(items.filter(({ inStock }) => inStock).map(({ id }) => id));
  const groups = KINDS.map(({ kind, legend }) => ({ legend, options: itemOptions(items, kind, query, needs) })).filter(({ options }) => options.length > 0);
  return (
    <div className="flex flex-col gap-6">
      <TextField label="Cari" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
      {stock.length === 0 && <p className="text-lg">Belum ada yang dicentang. Rencana memakai contoh dari daftar.</p>}
      {groups.map(({ legend, options }) => <ChoiceField key={legend} legend={legend} multiple options={options} value={stock} onChange={change} />)}
      {groups.length === 0 && <p className="text-lg">Tidak ada “{query.trim()}”. Tambahkan sendiri dari labelnya di bawah.</p>}
      {/* Berhasil terlihat dari centangnya; gagal harus terlihat di mana pun posisi gulirnya, di atas bilah navigasi HP. */}
      <p role="status" className={status?.failed ? "sticky bottom-20 border border-danger bg-field px-4 py-3 text-lg text-danger lg:bottom-4" : "sr-only"}>{status?.text}</p>
    </div>
  );
}

export function StockView() {
  const { data, error, reload, retry } = useLoad(fetchFuelItems);
  if (!data) {
    if (error) return <LoadError message={error.message} onRetry={retry} />;
    return <div role="status" aria-label="Memuat" className="h-96 border border-rule bg-field" />;
  }
  return (
    <div className="flex flex-col gap-8">
      {data.medical && <StatusBanner tone="perhatian" title="Rencana karbo dimatikan">Kamu mencatat kondisi medis di skrining. Ikuti saran dokter atau ahli gizi untuk makan saat ride.</StatusBanner>}
      {/* Item baru = daftar baru: urutan dan centang dibaca ulang dari server. */}
      <StockList key={data.items.map(({ id }) => id).join()} data={data} />
      {data.hiddenCount > 0 && <p className="max-w-prose text-base text-muted">{data.hiddenCount} item disembunyikan karena alergi atau pantanganmu, atau karena bahannya tidak bisa dipastikan.</p>}
      <AddItemForm needs={data.needs} onAdded={reload} />
      <p className="text-base text-muted">Sumber angka: <a href={EXTERNAL_URLS.tkpi} target="_blank" rel="noreferrer" className={LINK_CLASS}>TKPI Kementerian Kesehatan</a> dan label produk.</p>
    </div>
  );
}
