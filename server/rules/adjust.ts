// Penyesuaian harian program (BR-PRG-05, BR-PRG-06, BR-SAF-01/02/05; arsitektur § 3.3d). Fungsi murni.
import { t } from "../i18n";
import { SESSION_LIBRARY } from "./program";
import type { SafetyEvaluation } from "./safety";
import { checkPlacement, easy, isHard, type PlacedSession, type Replacement, rest, shorten } from "./session-change";

type Sized = Pick<PlacedSession, "kind" | "durationMin">;

function safetyReason({ signals, action }: SafetyEvaluation): string {
  if (signals.includes("sakit")) return t("Kamu sedang sakit. Istirahat dulu sampai dua hari bebas gejala. Sesi ini tidak perlu dikejar.");
  if (action === "istirahat") return t("Badanmu memberi tanda lelah yang kuat. Istirahat dulu. Sesi ini tidak perlu dikejar.");
  if (signals.includes("mulai_ringan")) return t("Kamu baru pulih dari sakit, jadi mulai lagi dengan ringan.");
  if (signals.includes("pilek")) return t("Selama pilek, cukup sesi santai.");
  return t("Badanmu memberi tanda lelah, jadi sesi ini diringankan.");
}

/** Sesi hari ini setelah peringatan; null = tidak perlu diubah. Berat → santai berdurasi sama, santai → dipersingkat (keputusan pemilik 2026-12-23). */
export function adjustForSafety(session: Sized, evaluation: SafetyEvaluation, lightenRatio: number): Replacement | null {
  if (evaluation.action === null || session.kind === "istirahat") return null;
  const reason = safetyReason(evaluation);
  if (evaluation.action === "istirahat") return rest(reason);
  const { min, max } = SESSION_LIBRARY.endurance;
  if (isHard(session.kind)) return easy("endurance", Math.min(max, Math.max(min, session.durationMin)), reason);
  // Pemulihan sudah yang paling ringan; saat pilek sesi santai boleh penuh.
  if (evaluation.action === "hanya_santai" || session.kind === "pemulihan") return null;
  return shorten(session, lightenRatio, reason);
}

export type OpenDay = { date: string; maxMinutes: number };
export type Makeup = { missedId: string; date: string };

/**
 * Hari baru untuk sesi berat yang terlewat: hari tersisa paling awal yang kosong, cukup waktunya, dan tidak menempel sesi berat lain (BR-PRG-05).
 * Tidak ada slot → dilewati. `sessions` = sesi aktif lain di minggu itu dan hari tepi minggu tetangga.
 */
export function placeMissed(missed: PlacedSession[], sessions: PlacedSession[], openDays: OpenDay[]): Makeup[] {
  const placed = [...sessions];
  const makeups: Makeup[] = [];
  for (const session of missed.filter(({ kind }) => isHard(kind))) {
    const day = openDays.find(({ date, maxMinutes }) => maxMinutes >= session.durationMin && !placed.some((other) => other.date === date && other.kind !== "istirahat")
      && checkPlacement([...placed, { ...session, date }]).length === 0);
    if (!day) continue;
    placed.push({ ...session, date: day.date });
    makeups.push({ missedId: session.id, date: day.date });
  }
  return makeups;
}

export type FreeRideRule = { minLoadRatio: number; zone3PlusMin: number };

/** BR-PRG-06: beban ≥ sesi berat terencana terkecil minggu itu. Tanpa angka beban dipakai menit di Zona 3 ke atas. */
export function isHardFreeRide({ load, zone3PlusMin }: { load: number | null; zone3PlusMin: number }, hardLoads: number[], rule: FreeRideRule): boolean {
  if (hardLoads.length === 0) return false;
  return load === null ? zone3PlusMin >= rule.zone3PlusMin : load >= Math.min(...hardLoads) * rule.minLoadRatio;
}

export function easeAfterHardRide(session: Sized): Replacement {
  const { min, max } = SESSION_LIBRARY.endurance;
  return easy("endurance", Math.min(max, Math.max(min, session.durationMin)), t("Ride bebasmu sudah berat, jadi sesi berat ini diganti santai supaya badan sempat pulih."));
}
