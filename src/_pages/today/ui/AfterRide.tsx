"use client";

import { formatLongDate, type Session, SESSION_LABELS, type Today } from "@/entities/training-day";
import { moveSession } from "@/features/move-session";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { describeMissed, nameTarget } from "../lib/after-ride";
import { useSync } from "../model/use-sync";

const SYNC_TEXTS = {
  diam: "Ride-mu belum masuk.",
  menunggu: "Sedang mengambil ride-mu…",
  selesai: "Ride-mu belum masuk juga. Pastikan jam atau bike computer-mu sudah mengirimnya ke intervals.icu, lalu coba lagi beberapa menit lagi.",
  gagal: "Layar belum bisa diperbarui. Muat ulang halaman.",
} as const;

export type AfterRideActions = { /** Muat ulang setelah sinkron; bila ride-nya masuk, kartu ini hilang. */ onSynced: () => Promise<unknown>; onMoved: (message: string) => Promise<void>; onRefused: () => Promise<unknown> };
type AfterRideProps = AfterRideActions & { session: Session; today: Today; moveTo: string | null; /** Belum ada tombol utama lain di layar. */ isPrimary: boolean };

function MoveButton({ session, today, moveTo, onMoved, onRefused }: Omit<AfterRideProps, "moveTo" | "isPrimary" | "onSynced" | "today"> & { today: string; moveTo: string }) {
  const { pending, submit, message } = useSubmit(async () => {
    try {
      await moveSession(session.id, moveTo);
    } catch (error) {
      await onRefused(); // hari kosongnya mungkin sudah berubah
      throw error;
    }
    await onMoved(`${SESSION_LABELS[session.kind]} dipindah ke ${formatLongDate(moveTo)}.`);
  });
  return (
    <>
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button onClick={submit} pendingLabel={pending && "Memindahkan…"}>Belum, pindah ke {nameTarget(today, moveTo)}</Button>
    </>
  );
}

/** Jam sesinya sudah selesai dan ride-nya belum masuk (brief hari-ini-setelah-ride). */
export function AfterRide({ session, today: { date, connection }, moveTo, isPrimary, onSynced, ...move }: AfterRideProps) {
  const sync = useSync(onSynced);
  const isWaiting = sync.pending || sync.phase === "menunggu";
  /** Tanpa koneksi, ride tidak bisa diambil dan sesi tidak dinilai terlewat. */
  const isConnected = connection === "terhubung";
  return (
    <section aria-labelledby="judul-setelah-ride" className="surface flex flex-col items-start gap-3 p-[min(1.25rem,6.25vw)]">
      <div>
        <h3 id="judul-setelah-ride" className="type-heading">Sudah gowes?</h3>
        <p role="status" className="mt-1 max-w-prose text-lg">{SYNC_TEXTS[sync.phase]}</p>
      </div>
      {sync.message && <p role="alert" className="text-danger">{sync.message}</p>}
      {isConnected && <Button variant={isPrimary ? "utama" : "biasa"} onClick={sync.submit} pendingLabel={isWaiting && "Mengambil…"}>Sudah, ambil datanya</Button>}
      {moveTo && <MoveButton session={session} today={date} moveTo={moveTo} {...move} />}
      {isConnected && <p className="max-w-prose text-base text-muted">{describeMissed(session)}</p>}
    </section>
  );
}
