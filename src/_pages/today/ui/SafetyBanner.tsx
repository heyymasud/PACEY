"use client";

import { Fragment } from "react";
import { describeSession, type SafetyAlert } from "@/entities/training-day";
import { EXTERNAL_URLS } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, INLINE_LINK_CLASS, StatusBanner } from "@/shared/ui";
import { overrideSafety } from "../api/actions";
import { signalSentences } from "../lib/safety-texts";
import { useT } from "@/shared/i18n";

const REPEATED = 2;

function OverrideButton({ alertId, isRest, onOverridden }: { alertId: string; isRest: boolean; onOverridden: () => Promise<unknown> }) {
  const t = useT();
  const { pending, submit, message } = useSubmit(async () => {
    await overrideSafety(alertId);
    await onOverridden();
  });
  return (
    <div className="flex flex-col items-start gap-3">
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button variant={isRest ? "biasa" : "teks"} onClick={submit} pendingLabel={pending && t("Mengembalikan…")}>{t("Tetap jalankan sesi asli")}</Button>
    </div>
  );
}

function Emergency() {
  const t = useT();
  return <p className="mt-2">{t("Nyeri dada, pingsan, atau sesak yang tidak biasa? Hentikan latihan dan hubungi")}{" "}{Object.entries(EXTERNAL_URLS.emergency).map(([number, href], i) => <Fragment key={number}>{i > 0 && ` ${t("atau")} `}<a href={href} className={`${INLINE_LINK_CLASS} font-semibold`}>{number}</a></Fragment>)}.</p>;
}

/** Peringatan dari mesin aturan, tidak pernah dari AI: tandanya, lalu perubahan sesinya (FR-SAF-01/02/07). */
export function SafetyBanner({ alert, onOverridden }: { alert: SafetyAlert; onOverridden: () => Promise<unknown> }) {
  const t = useT();
  const isRest = alert.level === "oranye";
  return (
    <StatusBanner tone={isRest ? "istirahat" : "perhatian"} title={isRest ? t("Istirahat dulu") : t("Perhatian")} action={alert.canOverride && <OverrideButton alertId={alert.id} isRest={isRest} onOverridden={onOverridden} />}>
      <p>{signalSentences(t, alert.signals)}</p>
      {alert.change && <p className="mt-2 font-semibold">{t("{session} menjadi {session2}.", { session: describeSession(t, alert.change.from), session2: describeSession(t, alert.change.to) })}</p>}
      {alert.seeDoctor && <p className="mt-2 font-semibold">{t("Sudah lebih dari seminggu. Periksa ke dokter.")}</p>}
      {alert.overridden && <p className="mt-2">{t("Kamu memilih sesi asli. Berhenti kalau badan terasa makin berat.")}</p>}
      {alert.overrides >= REPEATED && <p className="mt-2">{t("Dalam dua minggu ini sudah {overrides} kali peringatan diabaikan. Badanmu butuh waktu pulih.", { overrides: alert.overrides })}</p>}
      {isRest && <Emergency />}
    </StatusBanner>
  );
}
