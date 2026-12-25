"use client";

import Link from "next/link";
import { formatLongDate, type Session, SESSION_LABELS, type Today } from "@/entities/training-day";
import { moveSession } from "@/features/move-session";
import { UPLOAD_PATH } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, LINK_CLASS } from "@/shared/ui";
import { describeMissed, nameTarget } from "../lib/after-ride";
import { useSync } from "../model/use-sync";
import { useT } from "@/shared/i18n";

const SYNC_TEXTS = {
  diam: "Ride-mu belum masuk.",
  menunggu: "Sedang mengambil ride-mu…",
  selesai: "Ride-mu belum masuk juga. Pastikan jam atau bike computer-mu sudah mengirimnya ke intervals.icu, lalu coba lagi beberapa menit lagi.",
  gagal: "Layar belum bisa diperbarui. Muat ulang halaman.",
} as const;

export type AfterRideActions = { /** Muat ulang setelah sinkron; bila ride-nya masuk, kartu ini hilang. */ onSynced: () => Promise<unknown>; onMoved: (message: string) => Promise<void>; onRefused: () => Promise<unknown> };
type AfterRideProps = AfterRideActions & { session: Session; today: Today; moveTo: string | null; /** Belum ada tombol utama lain di layar. */ isPrimary: boolean };

function MoveButton({ session, today, moveTo, onMoved, onRefused }: Omit<AfterRideProps, "moveTo" | "isPrimary" | "onSynced" | "today"> & { today: string; moveTo: string }) {
  const t = useT();
  const { pending, submit, message } = useSubmit(async () => {
    try {
      await moveSession(session.id, moveTo);
    } catch (error) {
      await onRefused(); // hari kosongnya mungkin sudah berubah
      throw error;
    }
    await onMoved(t("{nilai} dipindah ke {longDate}.", { nilai: t(SESSION_LABELS[session.kind]), longDate: formatLongDate(t, moveTo) }));
  });
  return (
    <>
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button onClick={submit} pendingLabel={pending && t("Memindahkan…")}>{t("Belum, pindah ke {target}", { target: nameTarget(t, today, moveTo) })}</Button>
    </>
  );
}

/** Jam sesinya sudah selesai dan ride-nya belum masuk (brief hari-ini-setelah-ride). */
export function AfterRide({ session, today: { date, connection }, moveTo, isPrimary, onSynced, ...move }: AfterRideProps) {
  const t = useT();
  const sync = useSync(onSynced);
  const isWaiting = sync.pending || sync.phase === "menunggu";
  /** Tanpa koneksi, ride tidak bisa diambil dan sesi tidak dinilai terlewat. */
  const isConnected = connection === "terhubung";
  return (
    <section aria-labelledby="judul-setelah-ride" className="surface flex flex-col items-start gap-3 p-[min(1.25rem,6.25vw)]">
      <div>
        <h3 id="judul-setelah-ride" className="type-heading">{t("Sudah gowes?")}</h3>
        <p role="status" className="mt-1 max-w-prose text-lg">{t(SYNC_TEXTS[sync.phase])}</p>
      </div>
      {sync.message && <p role="alert" className="text-danger">{sync.message}</p>}
      {isConnected && <Button variant={isPrimary ? "utama" : "biasa"} onClick={sync.submit} pendingLabel={isWaiting && t("Mengambil…")}>{t("Sudah, ambil datanya")}</Button>}
      {moveTo && <MoveButton session={session} today={date} moveTo={moveTo} {...move} />}
      {isConnected && <Link href={UPLOAD_PATH} className={`${LINK_CLASS} text-base`}>{t("Unggah file ride")}</Link>}
      {isConnected && <p className="max-w-prose text-base text-muted">{describeMissed(t, session)}</p>}
    </section>
  );
}
