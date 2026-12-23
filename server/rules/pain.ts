// Keluhan nyeri/cedera → saran dan tindakan (BR-SAF-06). Fungsi murni; AI hanya menanyakan rinciannya.
export type PainReport = { character: "tajam" | "pegal"; durationDays: number; swelling: boolean };
export type PainAdvice = {
  /** jeda = hentikan program dulu; ringankan = sesi terdekat dibuat pemulihan. */
  action: "jeda" | "ringankan";
  seeDoctor: boolean;
  message: string;
};

export function assessPain({ character, durationDays, swelling }: PainReport, doctorAfterDays: number): PainAdvice {
  if (character === "tajam" || swelling || durationDays > doctorAfterDays) {
    const why = [character === "tajam" && "nyerinya tajam", swelling && "ada bengkak", durationDays > doctorAfterDays && `sudah lebih dari ${doctorAfterDays} hari`].filter(Boolean).join(" dan ");
    return { action: "jeda", seeDoctor: true, message: `Karena ${why}, periksakan ke dokter atau fisioterapis sebelum gowes lagi. Sambil menunggu, sebaiknya programmu dijeda.` };
  }
  return { action: "ringankan", seeDoctor: false, message: `Sesi terdekat sebaiknya dibuat ringan dulu. Berhenti kalau nyerinya bertambah, dan periksa ke dokter kalau belum hilang setelah ${doctorAfterDays} hari.` };
}
