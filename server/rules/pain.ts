// Keluhan nyeri/cedera → saran dan tindakan (BR-SAF-06). Fungsi murni; AI hanya menanyakan rinciannya.
import { t } from "../i18n";

export type PainReport = { character: "tajam" | "pegal"; durationDays: number; swelling: boolean };
export type PainAdvice = {
  /** jeda = hentikan program dulu; ringankan = sesi terdekat dibuat pemulihan. */
  action: "jeda" | "ringankan";
  seeDoctor: boolean;
  message: string;
};

export function assessPain({ character, durationDays, swelling }: PainReport, doctorAfterDays: number): PainAdvice {
  if (character === "tajam" || swelling || durationDays > doctorAfterDays) {
    const why = [character === "tajam" && t("nyerinya tajam"), swelling && t("ada bengkak"), durationDays > doctorAfterDays && t("sudah lebih dari {days} hari", { days: doctorAfterDays })].filter(Boolean).join(t(" dan "));
    return { action: "jeda", seeDoctor: true, message: t("Karena {why}, periksakan ke dokter atau fisioterapis sebelum gowes lagi. Sambil menunggu, sebaiknya programmu dijeda.", { why }) };
  }
  return { action: "ringankan", seeDoctor: false, message: t("Sesi terdekat sebaiknya dibuat ringan dulu. Berhenti kalau nyerinya bertambah, dan periksa ke dokter kalau belum hilang setelah {doctorAfterDays} hari.", { doctorAfterDays }) };
}
