import type { EventKind } from "../model/types";

export const EVENT_KINDS: { value: EventKind; label: string }[] = [
  { value: "gran_fondo", label: "Gran fondo" },
  { value: "fun_ride", label: "Fun ride" },
  { value: "lomba_road", label: "Lomba road" },
  { value: "mtb", label: "MTB" },
  { value: "touring", label: "Touring" },
];
