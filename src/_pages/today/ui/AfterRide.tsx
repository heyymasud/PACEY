"use client";

import { useState } from "react";
import { CalendarArrowDown, CircleHelp, Upload } from "lucide-react";
import { formatLongDate, type Session, SESSION_LABELS, type Today } from "@/entities/training-day";
import { moveSession } from "@/features/move-session";
import { UPLOAD_PATH } from "@/shared/config";
import { useAction } from "@/shared/lib";
import { Button, ListRow, Sheet } from "@/shared/ui";
import { describeMissed, nameTarget } from "../lib/after-ride";
import { useSync } from "../model/use-sync";
import { useT } from "@/shared/i18n";

export type AfterRideActions = { /** Muat ulang setelah sinkron; bila ride-nya masuk, baris ini hilang. */ reload: () => Promise<Today>; onMoved: (message: string) => Promise<void>; onRefused: () => Promise<unknown> };
type AfterRideProps = AfterRideActions & { session: Session; today: Today; moveTo: string | null };

function MoveRow({ session, today, moveTo, onMoved, onRefused }: Pick<AfterRideProps, "session" | "onMoved" | "onRefused"> & { today: string; moveTo: string }) {
  const t = useT();
  const { pending, run } = useAction(async () => {
    try {
      await moveSession(session.id, moveTo);
    } catch (error) {
      await onRefused(); // hari kosongnya mungkin sudah berubah
      throw error;
    }
    await onMoved(t("{nilai} dipindah ke {longDate}.", { nilai: t(SESSION_LABELS[session.kind]), longDate: formatLongDate(t, moveTo) }));
  });
  return <ListRow icon={CalendarArrowDown} hasChevron={false} pending={pending} onClick={() => run()} label={t("Belum, pindah ke {target}", { target: nameTarget(t, today, moveTo) })} detail={formatLongDate(t, moveTo)} />;
}

/** Jam sesinya sudah selesai dan ride-nya belum masuk: satu baris di kaki kartu sesi, jawabannya di lembar (brief hari-ini-setelah-ride). */
export function AfterRide({ session, today, moveTo, reload, onMoved, onRefused }: AfterRideProps) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  const sync = useSync(today, reload, t("Ride-mu belum masuk juga. Pastikan jam atau bike computer-mu sudah mengirimnya ke intervals.icu."));
  const close = () => setIsOpen(false);
  /** Tanpa koneksi, ride tidak bisa diambil dan sesi tidak dinilai terlewat. */
  const isConnected = today.connection === "terhubung";
  return (
    <>
      <ListRow icon={CircleHelp} pending={sync.pending} onClick={() => setIsOpen(true)} label={t("Sudah gowes?")} detail={sync.pending ? t("Mengambil data terbaru…") : t("Ride-mu belum masuk.")} />
      <Sheet open={isOpen} onClose={close} title={t("Sudah gowes?")} subtitle={`${t("Ride-mu belum masuk.")}${isConnected ? ` ${describeMissed(t, session)}` : ""}`}>
        {/* Mengambil data bisa belasan detik: lembarnya ditutup dulu, barisnya yang menunggu. */}
        {isConnected && <div className="mb-5"><Button variant="utama" onClick={() => { close(); void sync.run(); }}>{t("Sudah, ambil datanya")}</Button></div>}
        <div className="surface divide-y divide-rule overflow-hidden">
          {isConnected && <ListRow icon={Upload} href={UPLOAD_PATH} label={t("Unggah file ride")} detail={t("Dari jam atau bike computer")} />}
          {moveTo && <MoveRow session={session} today={today.date} moveTo={moveTo} onMoved={(message) => { close(); return onMoved(message); }} onRefused={onRefused} />}
        </div>
      </Sheet>
    </>
  );
}
