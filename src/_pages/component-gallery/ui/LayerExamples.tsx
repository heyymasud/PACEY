"use client";

import { CalendarArrowDown, Flag, Goal, LogOut, Repeat2 } from "lucide-react";
import { useState } from "react";
import { showToast } from "@/shared/lib";
import { ActionSheet, Button, ConfirmDialog, EmptyState, FileField, FormActions, ListGroup, ListRow, ListSkeleton, MoreButton, Panel, Sheet, TextField } from "@/shared/ui";

type Layer = "lembar" | "aksi" | "dialog";

/** Lapisan di atas layar dan baris daftar (brief interaksi-mobile). */
export function LayerExamples() {
  const [open, setOpen] = useState<Layer | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const layer = (id: Layer) => ({ open: open === id, onClose: () => setOpen(null) });
  return (
    <>
      <ListGroup title="Baris daftar">
        <ListRow icon={Goal} label="Lembar" detail="Mengubah atau mengisi sesuatu" onClick={() => setOpen("lembar")} />
        <ListRow icon={LogOut} label="Dialog" detail="Keputusan berakibat besar" tone="bahaya" onClick={() => setOpen("dialog")} />
        <ListRow icon={Repeat2} label="Sedang berjalan" pending hasChevron={false} />
      </ListGroup>
      <div className="flex flex-wrap items-center gap-3">
        <MoreButton label="Lembar aksi" onClick={() => setOpen("aksi")} />
        <Button onClick={() => showToast("Tersimpan.")}>Toast berhasil</Button>
        <Button onClick={() => showToast("Belum ada ride baru.", { tone: "info" })}>Toast info</Button>
        <Button onClick={() => showToast("Tidak bisa terhubung.", { tone: "gagal", action: { label: "Coba lagi", onAction: () => showToast("Tersimpan.") } })}>Toast gagal</Button>
      </div>
      <FileField label="File ride" accept=".fit,.gpx" file={file} onPick={setFile} help="Tidak dikirim ke mana pun." />
      <Panel><EmptyState icon={Flag} title="Belum ada event" action={<Button>Tambah event</Button>}>Keadaan kosong menyebut kapan terisi.</EmptyState></Panel>
      <ListSkeleton rows={2} />
      <Sheet {...layer("lembar")} isForm title="Contoh lembar" subtitle="Ubah isiannya lalu tutup: ada konfirmasi.">
        <form onSubmit={(event) => { event.preventDefault(); setOpen(null); showToast("Tersimpan."); }} className="flex flex-col gap-4">
          <TextField label="Nama" defaultValue="Gran Fondo" />
          <FormActions submitLabel="Simpan" pending={false} message={null} />
        </form>
      </Sheet>
      <ActionSheet {...layer("aksi")} title="Ride panjang" subtitle="Minggu, 27 Desember" actions={[{ icon: CalendarArrowDown, label: "Geser ke hari lain", onSelect: () => showToast("Digeser.") }, { icon: Repeat2, label: "Ganti sesi", detail: "Coach mengusulkan penggantinya", onSelect: () => setOpen("lembar") }]} />
      <ConfirmDialog {...layer("dialog")} title="Keluar?" confirmLabel="Keluar" variant="bahaya" onConfirm={() => setOpen(null)}><p>Akibatnya disebut di sini.</p></ConfirmDialog>
    </>
  );
}
