/** Sesi yang belum dijalani dan masih berlaku. */
export const OPEN_STATUSES = ["terjadwal", "digeser"];
/** Sesi yang masih berlaku; diganti, terlewat, dan dibatalkan tidak dihitung. */
export const ACTIVE_STATUSES = [...OPEN_STATUSES, "selesai"];
