"use client";

import { useState } from "react";
import { DateField, SelectField } from "@/shared/ui";

const TIMES = [{ value: "05:30", label: "05.30" }, { value: "06:00", label: "06.00" }];

export function PickerExamples() {
  const [time, setTime] = useState("05:30");
  const [date, setDate] = useState("");
  return (
    <>
      <SelectField label="Jam gowes" options={TIMES} value={time} onChange={setTime} />
      <DateField label="Tanggal" min="2027-01-10" value={date} onChange={setDate} />
    </>
  );
}
