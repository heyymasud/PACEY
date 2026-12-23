"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { formatLongDate, SESSION_LABELS, SessionFacts } from "@/entities/training-day";
import { ROUTES, sessionPath } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { LINK_CLASS, LoadFailure, Panel, TITLE_CLASS } from "@/shared/ui";
import { fetchSession } from "../api/session-api";
import { ChangeSession } from "./ChangeSession";
import { FuelingPlan } from "./FuelingPlan";

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-40 border border-rule bg-field" />
      <div className="h-64 border border-rule bg-field" />
    </div>
  );
}

/** Satu sesi: apa yang dijalani, makan & minumnya, dan mengubahnya (UF-03, UF-06). */
export function SessionView({ initialId }: { initialId: string }) {
  const [sessionId, setSessionId] = useState(initialId);
  const [notice, setNotice] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  // useCallback: useLoad memuat ulang setiap kali fungsinya berganti, jadi harus stabil per sesi.
  const { data: loaded, error, reload, retry } = useLoad(useCallback(() => fetchSession(sessionId), [sessionId]));
  const data = loaded?.session.id === sessionId ? loaded : null; // setelah diganti, sesi lama tidak boleh tampil di alamat baru

  /** Sesi pengganti punya alamat sendiri; halaman tetap di tempat supaya hasilnya terbaca. */
  async function showChange(message: string, nextId = sessionId) {
    setNotice(message);
    if (nextId === sessionId) await reload().catch(() => setNotice(`${message} Layar belum diperbarui, muat ulang halaman.`));
    else {
      window.history.replaceState(null, "", sessionPath(nextId));
      setSessionId(nextId);
    }
    titleRef.current?.focus();
  }

  return (
    <>
      <Link href={ROUTES.home} className={`${LINK_CLASS} gap-1 text-base`}><ArrowLeft aria-hidden size={20} />Hari ini</Link>
      <h1 ref={titleRef} tabIndex={-1} className={`mt-2 wrap-anywhere outline-none ${TITLE_CLASS}`}>{data ? SESSION_LABELS[data.session.kind] : "Sesi"}</h1>
      {data && <p className="mt-2 text-lg text-muted">{formatLongDate(data.session.date)}</p>}
      <p role="status" className={notice ? "mt-4 border-2 border-ink bg-field px-4 py-3 text-lg font-semibold" : "sr-only"}>{notice}</p>
      <div className="mt-6 flex flex-col gap-6">
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle="Sesi tidak ditemukan" missingText="Programmu mungkin sudah berubah." /> : <Skeleton />)}
        {data && (
          <>
            <Panel><SessionFacts session={data.session} hrEstimated={data.hrEstimated} /></Panel>
            {data.fueling && <FuelingPlan fueling={data.fueling} onSwapped={() => reload().catch(() => setNotice("Item diganti. Layar belum diperbarui, muat ulang halaman."))} />}
            {data.canChange && <ChangeSession key={`${data.session.id}-${data.session.date}`} detail={data} onChanged={showChange} />}
          </>
        )}
      </div>
    </>
  );
}
