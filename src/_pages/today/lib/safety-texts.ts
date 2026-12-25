import type { SafetyAlert, Signal } from "@/entities/training-day";
import { type T } from "@/shared/i18n";

const SIGNAL_TEXTS: Record<Signal, string> = {
  kesegaran: "Kesegaranmu sangat rendah.",
  hr_istirahat: "Detak istirahatmu lebih tinggi dari biasanya, beberapa hari berturut.",
  tidur: "Tidurmu kurang, beberapa malam berturut.",
  ride_berat: "Sesi santai kemarin terasa sangat berat.",
  sakit: "Kamu sedang sakit atau baru saja sakit.",
  pilek: "Kamu sedang pilek.",
  mulai_ringan: "Kamu baru pulih dari sakit.",
};
export const signalSentences = (t: T, signals: SafetyAlert["signals"]) => signals.map((signal) => t(SIGNAL_TEXTS[signal])).join(" ");

const DATA_NAMES: Partial<Record<Signal, string>> = { kesegaran: "Kesegaran", hr_istirahat: "detak istirahat", tidur: "tidur", ride_berat: "rasa ride kemarin" };

/** Data yang belum cukup tidak boleh terbaca "aman" (EC-DAT-07). null = semua tanda bisa dicek. */
export function uncheckedText(t: T, signals: Signal[]): string | null {
  const names = signals.flatMap((signal) => t(DATA_NAMES[signal]) ?? []);
  if (names.length === 0) return null;
  return t("Tanda lelah belum bisa dicek lengkap: data {names} belum cukup.", { names: new Intl.ListFormat(t.locale).format(names) });
}
