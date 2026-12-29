"use client";

import { Bike as BikeIcon, Plus } from "lucide-react";
import { useState } from "react";
import { BIKES, bikeSummary, type Bike, type OwnedBike } from "@/entities/athlete";
import { useT } from "@/shared/i18n";
import { showToast, useLoad, useSubmit } from "@/shared/lib";
import { ChoiceField, ConfirmAction, FormActions, ListGroup, ListRow, ListSkeleton, LoadError, TextField } from "@/shared/ui";
import { deleteBike, fetchBikes, saveBike } from "../api/bike-api";

/** "12,5" atau "12.5"; kosong = tidak tahu. */
function readWeight(text: string): number | string | null {
  const value = text.trim().replace(",", ".");
  return value === "" ? null : Number.isFinite(Number(value)) ? Number(value) : text;
}

function BikeForm({ bike, onSaved, onCancel }: { bike: OwnedBike | null; onSaved: (bikes: OwnedBike[]) => void; onCancel?: () => void }) {
  const t = useT();
  const [name, setName] = useState(bike?.name ?? "");
  const [kind, setKind] = useState<Bike | undefined>(bike?.kind);
  const [weight, setWeight] = useState(bike?.weightKg?.toLocaleString(t.locale) ?? "");
  const { formRef, pending, submit, message, fieldError } = useSubmit(async () => {
    onSaved((await saveBike(bike?.id ?? null, { name, kind, weightKg: readWeight(weight) })).bikes);
    showToast(t("Tersimpan."));
  });
  return (
    <div className="flex flex-col gap-5">
      <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-5">
        <TextField label={t("Nama sepeda")} value={name} maxLength={40} autoComplete="off" help={t("Untuk membedakan, misalnya “Si Merah”. Tidak dikirim ke AI.")} error={fieldError("name")} onChange={(event) => setName(event.target.value)} />
        <ChoiceField legend={t("Jenisnya")} options={BIKES} value={kind ? [kind] : []} error={fieldError("kind")} onChange={([next]) => setKind(next)} />
        <TextField label={t("Bobot (kg)")} value={weight} inputMode="decimal" autoComplete="off" help={t("Boleh kosong atau perkiraan. Terasa pengaruhnya di tanjakan.")} error={fieldError("weightKg")} onChange={(event) => setWeight(event.target.value)} />
        <FormActions submitLabel={t("Simpan")} pending={pending} message={message} onCancel={onCancel} />
      </form>
      {bike && (
        <ConfirmAction label={t("Hapus sepeda")} title={t("Hapus {name}?", { name: bike.name })} confirmLabel={t("Hapus")} pendingLabel={t("Menghapus…")} variant="bahaya" onConfirm={async () => { onSaved((await deleteBike(bike.id)).bikes); showToast(t("Sepeda dihapus.")); }}>
          {t("Ride-mu tetap ada, tetapi tidak lagi memakai sepeda ini.")}
        </ConfirmAction>
      )}
    </div>
  );
}

/** Daftar sepeda dan formulirnya, di dalam satu lembar Pengaturan. */
export function BikeList() {
  const t = useT();
  const { data, error, retry } = useLoad(fetchBikes);
  const [updated, setUpdated] = useState<OwnedBike[] | null>(null);
  /** "baru" = menambah; null = daftarnya. */
  const [editing, setEditing] = useState<OwnedBike | "baru" | null>(null);
  const bikes = updated ?? data?.bikes;
  if (!bikes) return error ? <LoadError message={error.message} onRetry={retry} /> : <ListSkeleton groups={1} rows={2} />;
  const finish = (next: OwnedBike[]) => { setUpdated(next); setEditing(null); };
  if (editing || bikes.length === 0) return <BikeForm bike={editing === "baru" ? null : editing} onSaved={finish} onCancel={bikes.length > 0 ? () => setEditing(null) : undefined} />;
  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">{t("Dipilih otomatis di tiap ride menurut jenisnya. Bisa kamu ganti di ulasan ride.")}</p>
      <ListGroup>
        {[
          ...bikes.map((bike) => <ListRow key={bike.id} icon={BikeIcon} label={bike.name} detail={bikeSummary(t, bike)} onClick={() => setEditing(bike)} />),
          <ListRow key="baru" icon={Plus} label={t("Tambah sepeda")} onClick={() => setEditing("baru")} />,
        ]}
      </ListGroup>
    </div>
  );
}
