"use client";

import { useEffect, useRef, useState } from "react";
import { EVENT_KINDS, type EventKind } from "@/entities/event";
import { useT } from "@/shared/i18n";
import { useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions, SelectField, TextField } from "@/shared/ui";
import { saveEvent } from "../api/event-api";
import { type FormStart, readNumber, readStations } from "../lib/form-values";
import type { RouteFile } from "../model/types";
import { RouteFileField } from "./RouteFileField";

const MAX_NAME = 80;
type Role = "utama" | "latihan";

type EventFormProps = {
  /** null = event baru. */
  eventId: string | null;
  today: string;
  initial: FormStart | null;
  /** Event utama lain yang akan tergantikan. */
  otherMain: string | null;
  /** Dibuka lewat tombol: fokus pindah ke isian pertama. */
  takesFocus?: boolean;
  onSaved: (saved: { id: string; replan: boolean }) => Promise<unknown>;
  onCancel?: () => void;
};

export function EventForm({ eventId, today, initial, otherMain, takesFocus = false, onSaved, onCancel }: EventFormProps) {
  const t = useT();
  const toText = (value: number | string | null | undefined) => (typeof value === "number" ? value.toLocaleString(t.locale, { useGrouping: false }) : value ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [date, setDate] = useState(initial?.date ?? "");
  const [kind, setKind] = useState<EventKind>(initial?.kind ?? "gran_fondo");
  const [distance, setDistance] = useState(toText(initial?.distanceKm));
  const [elevation, setElevation] = useState(toText(initial?.elevationM));
  const [stations, setStations] = useState(initial?.waterStationsKm.join(", ") ?? "");
  const [route, setRoute] = useState(initial?.route ?? null);
  const [role, setRole] = useState<Role>((initial?.isMain ?? otherMain === null) ? "utama" : "latihan");
  const [isReading, setReading] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (takesFocus) nameRef.current?.focus(); }, [takesFocus]);

  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => onSaved(await saveEvent(eventId, {
    name, date, kind, distanceKm: readNumber(distance), elevationM: elevation.trim() === "" ? null : readNumber(elevation), waterStationsKm: readStations(stations), route, isMain: role === "utama",
  })));

  function fill({ distanceKm, elevationM, waterStationsKm, profile, climbs }: RouteFile) {
    setDistance(toText(distanceKm));
    if (elevationM !== null) setElevation(toText(elevationM));
    if (waterStationsKm.length > 0) setStations(waterStationsKm.join(", "));
    setRoute(profile.length > 0 ? { profile, climbs } : null);
  }

  const mainHelp = otherMain === null ? t("Program menyiapkanmu untuk satu event utama.") : t("Menggantikan {name} sebagai event utama.", { name: otherMain });
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6">
      <div>
        <TextField ref={nameRef} label={t("Nama event")} value={name} maxLength={MAX_NAME} autoComplete="off" error={fieldError("name")} onChange={(event) => setName(event.target.value)} />
        <TextField label={t("Tanggal")} type="date" min={today} value={date} error={fieldError("date")} onChange={(event) => setDate(event.target.value)} />
        <SelectField label={t("Jenis")} options={EVENT_KINDS} value={kind} error={fieldError("kind")} onChange={(event) => setKind(event.target.value as EventKind)} />
      </div>
      <div>
        <RouteFileField onRead={fill} onPending={setReading} />
        <TextField label={t("Jarak (km)")} inputMode="decimal" autoComplete="off" value={distance} error={fieldError("distanceKm")} onChange={(event) => setDistance(event.target.value)} />
        <TextField label={t("Elevasi naik (m, boleh kosong)")} inputMode="numeric" autoComplete="off" value={elevation} error={fieldError("elevationM")} onChange={(event) => setElevation(event.target.value)} />
        <TextField label={t("Km water station (boleh kosong)")} autoComplete="off" help={t("Pisahkan dengan koma, contoh: 25, 60.")} value={stations} error={fieldError("waterStationsKm")} onChange={(event) => setStations(event.target.value)} />
      </div>
      <ChoiceField<Role>
        legend={t("Peran event")} value={[role]} onChange={([next]) => next && setRole(next)}
        options={[{ value: "utama", label: "Event utama", help: mainHelp }, { value: "latihan", label: "Event latihan", help: "Dihitung sebagai latihan berat. Dua hari sebelumnya dibuat ringan." }]}
      />
      <FormActions submitLabel={eventId === null ? t("Simpan event") : t("Simpan perubahan")} pending={pending || isReading} message={message} onCancel={onCancel} />
    </form>
  );
}
