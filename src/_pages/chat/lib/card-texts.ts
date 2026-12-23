import { describeSession, formatShortDate, SESSION_LABELS } from "@/entities/training-day";
import type { ChatCard } from "../model/types";

export type CardTexts = { title: string; from: string; to: string; reason: string };

/** Isi kartu usulan: yang berubah saja, lalu akibatnya. */
export function describeCard(card: ChatCard): CardTexts {
  switch (card.kind) {
    case "geser": {
      const { from, to } = card.payload;
      const swap = to.swapKind && to.swapKind !== "istirahat" ? ` Bertukar hari dengan ${SESSION_LABELS[to.swapKind]}.` : "";
      return { title: "Geser sesi", from: formatShortDate(from.date), to: formatShortDate(to.date), reason: `${describeSession(from)}.${swap}` };
    }
    case "ganti": {
      const { from, to } = card.payload;
      return { title: from.date ? `Ganti sesi ${formatShortDate(from.date)}` : "Ganti sesi", from: describeSession(from), to: describeSession(to), reason: to.explanation };
    }
    case "jeda": return { title: "Jeda program", from: "Berjalan", to: "Dijeda", reason: "Semua sesi mulai hari ini dibatalkan. Saat kamu lanjut, minggu pertama dibuat lebih ringan." };
    case "lanjut": return { title: "Lanjutkan program", from: "Dijeda", to: "Berjalan", reason: "Sisa minggu ini disusun ulang dengan beban lebih ringan." };
  }
}

/** Satu baris setelah diputuskan. */
export function describeOutcome(card: ChatCard): string {
  const { title, from, to } = describeCard(card);
  if (card.status === "accepted") return `Disetujui: ${title.charAt(0).toLowerCase()}${title.slice(1)}, ${from} menjadi ${to}.`;
  return card.status === "rejected" ? "Usulan ditolak. Programmu tetap." : "Usulan ini sudah tidak berlaku.";
}
