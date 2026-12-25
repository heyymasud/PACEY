export type EventKind = "gran_fondo" | "fun_ride" | "lomba_road" | "mtb" | "touring";
export type EventDraft = { name: string; /** Tanggal lokal "YYYY-MM-DD". */ date: string; kind: EventKind; distanceKm: number; elevationM: number | null; isMain: boolean };
/** `daysUntil` negatif = sudah lewat. */
export type EventSummary = EventDraft & { id: string; daysUntil: number };
