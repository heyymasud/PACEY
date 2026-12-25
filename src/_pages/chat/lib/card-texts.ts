import { describeSession, formatShortDate, SESSION_LABELS } from "@/entities/training-day";
import type { ChatCard } from "../model/types";
import { describeCourse, formatEventDate } from "@/entities/event";
import { type T } from "@/shared/i18n";

export type CardTexts = { title: string; from: string; to: string; reason: string };

/** Isi kartu usulan: yang berubah saja, lalu akibatnya. */
export function describeCard(t: T, card: ChatCard): CardTexts {
  switch (card.kind) {
    case "geser": {
      const { from, to } = card.payload;
      const swap = to.swapKind && to.swapKind !== "istirahat" ? ` ${t("Bertukar hari dengan {nilai}.", { nilai: t(SESSION_LABELS[to.swapKind]) })}` : "";
      return { title: t("Geser sesi"), from: formatShortDate(t, from.date), to: formatShortDate(t, to.date), reason: `${describeSession(t, from)}.${swap}` };
    }
    case "ganti": {
      const { from, to } = card.payload;
      return { title: from.date ? t("Ganti sesi {shortDate}", { shortDate: formatShortDate(t, from.date) }) : t("Ganti sesi"), from: describeSession(t, from), to: describeSession(t, to), reason: to.explanation };
    }
    case "event": {
      const { payload } = card;
      return { title: t("Catat event"), from: t("Belum dicatat"), to: `${payload.name}, ${formatEventDate(t, payload.date)}`, reason: `${describeCourse(t, payload)}. ${payload.isMain ? t("Program akan menyiapkanmu untuk event ini.") : t("Dihitung sebagai latihan berat, dan hari-hari di sekitarnya dibuat ringan.")}` };
    }
    case "jeda": return { title: t("Jeda program"), from: t("Berjalan"), to: t("Dijeda"), reason: t("Semua sesi mulai hari ini dibatalkan. Saat kamu lanjut, minggu pertama dibuat lebih ringan.") };
    case "lanjut": return { title: t("Lanjutkan program"), from: t("Dijeda"), to: t("Berjalan"), reason: t("Sisa minggu ini disusun ulang dengan beban lebih ringan.") };
  }
}

/** Satu baris setelah diputuskan. */
export function describeOutcome(t: T, card: ChatCard): string {
  if (card.kind === "event" && card.status === "accepted") return t("Event dicatat: {name}. Lihat kesiapanmu di halaman Event.", { name: card.payload.name });
  const { title, from, to } = describeCard(t, card);
  if (card.status === "accepted") return t("Disetujui: {toLowerCase}{title}, {from} menjadi {to}.", { toLowerCase: title.charAt(0).toLowerCase(), title: title.slice(1), from, to });
  return card.status === "rejected" ? t("Usulan ditolak. Programmu tetap.") : t("Usulan ini sudah tidak berlaku.");
}
