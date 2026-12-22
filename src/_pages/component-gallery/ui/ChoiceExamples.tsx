"use client";

import { useState } from "react";
import { ChoiceField } from "@/shared/ui";

const SENSORS = [{ value: "wrist", label: "Pergelangan" }, { value: "strap", label: "Chest strap" }, { value: "later", label: "Lainnya", help: "Menyusul", disabled: true }];
const BIKES = [{ value: "road", label: "Road" }, { value: "mtb", label: "MTB" }];

export function ChoiceExamples() {
  const [sensor, setSensor] = useState(["wrist"]);
  const [bikes, setBikes] = useState<string[]>([]);
  return (
    <>
      <ChoiceField legend="Sensor" options={SENSORS} value={sensor} onChange={setSensor} />
      <ChoiceField legend="Sepeda" multiple options={BIKES} value={bikes} onChange={setBikes} error="Pilih minimal satu." />
    </>
  );
}
