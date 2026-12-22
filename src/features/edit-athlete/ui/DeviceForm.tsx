"use client";

import { useState } from "react";
import { type Device, HR_SENSORS, type HrSensor, type SectionData } from "@/entities/athlete";
import { useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions, TextField } from "@/shared/ui";
import type { FormProps } from "./form-props";

export function DeviceForm({ initial, deviceHint, submitLabel, onSave, onCancel }: FormProps<Device, SectionData["device"]> & { deviceHint: string | null }) {
  const [hrSensor, setHrSensor] = useState<HrSensor | undefined>(initial?.hrSensor);
  const [deviceName, setDeviceName] = useState(initial?.deviceName ?? deviceHint ?? "");
  const { formRef, pending, submit, fieldError, message } = useSubmit(() => onSave({ hrSensor, deviceName }));
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6">
      <ChoiceField legend="Sensor detak jantung" options={HR_SENSORS} value={hrSensor ? [hrSensor] : []} onChange={([next]) => setHrSensor(next)} error={fieldError("hrSensor")} />
      <TextField
        label="Nama perangkat (boleh kosong)" value={deviceName} onChange={(e) => setDeviceName(e.target.value)} maxLength={80} autoComplete="off"
        error={fieldError("deviceName")} help={deviceHint ? `Terbaca dari intervals.icu: ${deviceHint}` : undefined}
      />
      <FormActions submitLabel={submitLabel} pending={pending} message={message} onCancel={onCancel} />
    </form>
  );
}
