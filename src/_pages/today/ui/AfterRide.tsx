"use client";

import { CalendarArrowDown, Upload } from "lucide-react";
import { formatLongDate, type Session, SESSION_LABELS, type Today } from "@/entities/training-day";
import { moveSession } from "@/features/move-session";
import { UPLOAD_PATH } from "@/shared/config";
import { useAction } from "@/shared/lib";
import { Button, ListRow } from "@/shared/ui";
import { describeMissed, nameTarget } from "../lib/after-ride";
import { useSync } from "../model/use-sync";
import { useT } from "@/shared/i18n";

export type AfterRideActions = { /** Muat ulang setelah sinkron; bila ride-nya masuk, kartu ini hilang. */ reload: () => Promise<Today>; onMoved: (message: string) => Promise<void>; onRefused: () => Promise<unknown> };
type AfterRideProps = AfterRideActions & { session: Session; today: Today; moveTo: string | null; /** Belum ada tombol utama lain di layar. */ isPrimary: boolean };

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

/** Jam sesinya sudah selesai dan ride-nya belum masuk (brief hari-ini-setelah-ride). */
export function AfterRide({ session, today, moveTo, isPrimary, reload, onMoved, onRefused }: AfterRideProps) {
  const t = useT();
  const sync = useSync(today, reload, t("Ride-mu belum masuk juga. Pastikan jam atau bike computer-mu sudah mengirimnya ke intervals.icu."));
  /** Tanpa koneksi, ride tidak bisa diambil dan sesi tidak dinilai terlewat. */
  const isConnected = today.connection === "terhubung";
  return (
    <section aria-labelledby="judul-setelah-ride" className="surface overflow-hidden">
      <div className="p-5">
        <h3 id="judul-setelah-ride" className="type-value">{t("Sudah gowes?")}</h3>
        <p className="mt-1 mb-4 max-w-prose text-base text-muted">{t("Ride-mu belum masuk.")}{isConnected && ` ${describeMissed(t, session)}`}</p>
        {isConnected && <Button variant={isPrimary ? "utama" : "biasa"} onClick={() => sync.run()} pendingLabel={sync.pending && t("Mengambil…")}>{t("Sudah, ambil datanya")}</Button>}
      </div>
      <div className="divide-y divide-rule border-t border-rule">
        {moveTo && <MoveRow session={session} today={today.date} moveTo={moveTo} onMoved={onMoved} onRefused={onRefused} />}
        {isConnected && <ListRow icon={Upload} href={UPLOAD_PATH} label={t("Unggah file ride")} detail={t("Dari jam atau bike computer")} />}
      </div>
    </section>
  );
}
