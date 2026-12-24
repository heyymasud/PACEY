const FILLS = ["bg-zone-1", "bg-zone-2", "bg-zone-3", "bg-zone-4"];

/** Latar warna zona; Zona 5 memakai warna Zona 4. Nama atau nomor zonanya harus tertulis di dekatnya. */
export const zoneFill = (zone: number) => FILLS[Math.min(zone, FILLS.length) - 1];
