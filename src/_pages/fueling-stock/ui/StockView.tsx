"use client";

import { useState } from "react";
import { fetchFuelItems, type FuelItem, type FuelItems, saveFuelVisibility } from "@/entities/fuel-item";
import { EXTERNAL_URLS } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { INLINE_LINK_CLASS, LoadError, StatusBanner, TextField } from "@/shared/ui";
import { KINDS } from "../config/kinds";
import { itemOptions } from "../lib/item-options";
import type { SaveStatus } from "../lib/stock-saver";
import { useStock } from "../model/use-stock";
import { AddItemForm } from "./AddItemForm";
import { HiddenGroup } from "./HiddenGroup";
import { LevelRow } from "./LevelRow";
import { StockGroup } from "./StockGroup";
import { useT } from "@/shared/i18n";

type Group = FuelItem["kind"] | "disembunyikan";
type StockListProps = { data: FuelItems; opened: Group[]; onOpened: (update: (opened: Group[]) => Group[]) => void; onChanged: () => Promise<unknown> };

/** Di atas bilah navigasi HP. Toast berhasil melayang supaya daftar tidak bergeser, dan tidak menghalangi ketukan. */
function toastClass(status: SaveStatus | null): string {
  if (!status) return "sr-only";
  if (status.failed) return "bar sticky bottom-[calc(6.5rem+env(safe-area-inset-bottom))] rounded-control px-5 py-3 text-lg text-danger lg:bottom-4";
  return "pointer-events-none accent-fill fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-control px-5 py-3 text-base font-semibold lg:bottom-4 lg:left-[calc(50%+8rem)]";
}

function StockList({ data: { items, freeText }, opened, onOpened, onChanged }: StockListProps) {
  const t = useT();
  const [query, setQuery] = useState("");
  const { stock, status, change, notify } = useStock(items.filter(({ inStock }) => inStock).map(({ id }) => id));
  const keyword = query.trim();
  const searching = keyword !== "";
  const groups = KINDS.map(({ value, label, icon }) => ({ kind: value, legend: t(label), icon, options: itemOptions(t, items, value, query) })).filter(({ options }) => options.length > 0);
  const hidden = items.filter(({ allowed, name }) => !allowed && name.toLowerCase().includes(keyword.toLowerCase()));
  const matches = groups.reduce((sum, { options }) => sum + options.length, hidden.length);
  const toggleProps = (group: Group) => ({
    open: searching || opened.includes(group),
    onToggle: (open: boolean) => { if (!searching) onOpened((groups) => [...groups.filter((other) => other !== group), ...(open ? [group] : [])]); },
  });

  async function setHidden(id: string, isHidden: boolean, checkedFor: string[]) {
    try {
      await saveFuelVisibility({ itemId: id, hidden: isHidden, checkedFor });
    } catch (error) {
      notify({ text: error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), failed: true });
      return;
    }
    // Gagal keluar dari stok tidak berbahaya: item tersembunyi tidak pernah dipakai, dan pesan gagalnya sudah tampil.
    const isSaved = !isHidden || !stock.includes(id) || await change((latest) => latest.filter((other) => other !== id));
    if (isSaved) notify({ text: isHidden ? t("Disembunyikan. Lihat di bagian bawah daftar.") : t("Ditampilkan lagi."), failed: false });
    await onChanged();
  }
  return (
    <div className="flex flex-col gap-6">
      <TextField label={t("Cari")} type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
      {freeText.length > 0 && <StatusBanner tone="perhatian" title={t("Cek sendiri bahannya")}>{t("Kami tidak bisa memastikan: {freeText}. Sembunyikan yang tidak cocok untukmu.", { freeText: freeText.join(", ") })}</StatusBanner>}
      {stock.length === 0 && <p className="text-lg">{t("Belum ada yang dicentang. Rencana memakai contoh dari daftar.")}</p>}
      <div className="flex flex-col gap-3">
        {groups.map(({ kind, legend, icon, options }) => (
          // Kunci memuat kata kunci: tiap pencarian membuka lagi semua yang cocok, dan menghapusnya mengembalikan pilihan buka/tutup semula.
          <StockGroup
            key={`${kind}-${keyword}`} legend={legend} icon={icon} options={options} stock={stock} searching={searching} onChange={change}
            onHide={(id) => setHidden(id, true, [])} {...toggleProps(kind)}
          />
        ))}
        {hidden.length > 0 && <HiddenGroup key={`disembunyikan-${keyword}`} items={hidden} searching={searching} onShow={({ id, toCheck }) => setHidden(id, false, toCheck)} {...toggleProps("disembunyikan")} />}
      </div>
      <p role="status" className="sr-only">{searching && t("{nilai} item cocok", { nilai: matches || t("Tidak ada") })}</p>
      {matches === 0 && <p className="text-lg">{t("Tidak ada “{keyword}”. Tambahkan sendiri dari labelnya di bawah.", { keyword })}</p>}
      <p role="status" className={toastClass(status)}>{t(status?.text)}</p>
    </div>
  );
}

export function StockView() {
  const t = useT();
  const { data, error, reload, retry } = useLoad(fetchFuelItems);
  // Di sini, bukan di StockList: tidak ikut tertutup saat daftar dimuat ulang setelah menambah item.
  const [opened, setOpened] = useState<Group[]>([]);
  // Juga saat muat ulang gagal: daftar lama tidak memuat item baru, dan centang berikutnya akan mengeluarkannya dari stok.
  if (error) return <LoadError message={error.message} onRetry={retry} />;
  if (!data) return <div role="status" aria-label={t("Memuat")} className="h-96 surface" />;
  return (
    <div className="flex flex-col gap-8">
      {data.medical && <StatusBanner tone="perhatian" title={t("Rencana karbo dimatikan")}>{t("Kamu mencatat kondisi medis di skrining. Ikuti saran dokter atau ahli gizi untuk makan saat ride.")}</StatusBanner>}
      {data.level === "terlatih" && !data.medical && <LevelRow onReset={() => reload().catch(retry)} />}
      {/* Item baru = daftar baru: urutan dan centang dibaca ulang dari server. */}
      <StockList key={data.items.map(({ id }) => id).join()} data={data} opened={opened} onOpened={setOpened} onChanged={() => reload().catch(retry)} />
      <AddItemForm needs={data.needs} onAdded={() => reload().catch(retry)} />
      <p className="text-base text-muted">{t("Sumber angka:")}{" "}<a href={EXTERNAL_URLS.tkpi} target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>{t("TKPI Kementerian Kesehatan")}</a>{" "}{t("dan label produk.")}</p>
    </div>
  );
}
