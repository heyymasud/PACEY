"use client";

import { useId, useState } from "react";
import { type Schedule, type SectionData, WEEKDAYS } from "@/entities/athlete";
import { useSubmit } from "@/shared/lib";
import { FormActions, SelectField, StatusBanner } from "@/shared/ui";
import { DEFAULT_MINUTES, EMPTY_SCHEDULE, MAX_MINUTES, MIN_MINUTES, RIDE_TIMES, setDay } from "../lib/schedule";
import type { FormProps } from "./form-props";
import { useT } from "@/shared/i18n";

type DayRowProps = { name: string; invalid: boolean; day: Schedule["days"][number]; onChange: (change: Partial<Schedule["days"][number]>) => void };

function DayRow({ name, invalid, day, onChange }: DayRowProps) {
  const t = useT();
  const id = useId();
  return (
    <div className="flex min-h-14 flex-wrap items-center border-rule pr-4 not-first:border-t">
      <label htmlFor={id} className="flex min-h-14 min-w-[min(100%,8rem)] flex-1 cursor-pointer items-center gap-3 pl-4 text-lg font-semibold hover:underline">
        <input id={id} type="checkbox" checked={day.available} onChange={(e) => onChange({ available: e.target.checked, maxMinutes: day.maxMinutes || DEFAULT_MINUTES })} className="size-5 shrink-0 accent-mark" />
        {t(name)}
      </label>
      {day.available ? (
        <label className="flex max-w-full flex-wrap items-center gap-2 pl-4 text-base text-muted">
          <span className="sr-only">{t("Maksimal {name}", { name: t(name) })}</span>
          <input
            type="number" aria-invalid={invalid || undefined} inputMode="numeric" min={MIN_MINUTES} max={MAX_MINUTES} step={15} value={Number.isNaN(day.maxMinutes) ? "" : day.maxMinutes}
            onChange={(e) => onChange({ maxMinutes: e.target.valueAsNumber })}
            className="my-1.5 h-11 w-20 rounded-control border border-edge bg-field px-2 text-right text-lg font-bold aria-invalid:border-2 aria-invalid:border-danger text-ink"
          />
          {t("menit")}
        </label>
      ) : (
        <span className="pl-4 text-base text-muted">{t("Tidak bisa")}</span>
      )}
    </div>
  );
}

export function ScheduleForm({ initial, submitLabel, onSave, onCancel }: FormProps<Schedule, SectionData["schedule"]>) {
  const t = useT();
  const [schedule, setSchedule] = useState(initial ?? EMPTY_SCHEDULE);
  const [longRideChosen, setLongRideChosen] = useState(typeof initial?.longRideWeekday === "number");
  const { formRef, pending, submit, fieldError, message } = useSubmit(() =>
    // Menit di hari "tidak bisa" tidak dipakai server; kosong (NaN) di sana jangan sampai menggagalkan simpan.
    onSave({ ...schedule, days: schedule.days.map((day) => (day.available ? day : { available: false, maxMinutes: 0 })) }));
  const availableDays = WEEKDAYS.flatMap((label, i) => (schedule.days[i]?.available ? [{ value: String(i), label }] : []));
  const daysError = fieldError("days");
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6">
      <fieldset className="min-w-0" aria-describedby={daysError ? "galat-hari" : undefined}>
        <legend className="mb-2 text-base">{t("Centang hari yang bisa, lalu isi waktu paling lama untuk gowes.")}</legend>
        <div className="well rounded-control">
          {WEEKDAYS.map((name, i) => {
            const day = schedule.days[i];
            const invalid = Boolean(daysError && day?.available && !(Number.isInteger(day.maxMinutes) && day.maxMinutes >= MIN_MINUTES && day.maxMinutes <= MAX_MINUTES));
            return day && <DayRow key={name} invalid={invalid} name={name} day={day} onChange={(change) => setSchedule((s) => setDay(s, i, change, longRideChosen))} />;
          })}
        </div>
        {daysError && <p id="galat-hari" role="alert" className="mt-1 text-sm text-danger">{daysError}</p>}
      </fieldset>
      {availableDays.length === 0 ? (
        <StatusBanner tone="info" title={t("Belum ada hari yang dipilih")}>{t("Kamu tetap bisa lanjut, tetapi programnya akan kosong.")}</StatusBanner>
      ) : (
        <div>
          <SelectField
            label={t("Hari ride panjang")} options={availableDays} value={String(schedule.longRideWeekday)} error={fieldError("longRideWeekday")}
            onChange={(e) => {
              setLongRideChosen(true);
              setSchedule((s) => ({ ...s, longRideWeekday: Number(e.target.value) }));
            }}
          />
          <SelectField label={t("Biasa mulai gowes jam")} options={RIDE_TIMES} value={schedule.rideTime} error={fieldError("rideTime")} onChange={(e) => setSchedule((s) => ({ ...s, rideTime: e.target.value }))} />
        </div>
      )}
      <FormActions submitLabel={submitLabel} pending={pending} message={message} onCancel={onCancel} />
    </form>
  );
}
