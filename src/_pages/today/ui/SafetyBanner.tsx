import { Fragment } from "react";
import { describeSession, type SafetyAlert } from "@/entities/training-day";
import { EXTERNAL_URLS } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, StatusBanner } from "@/shared/ui";
import { overrideSafety } from "../api/actions";
import { signalSentences } from "../lib/safety-texts";

const REPEATED = 2;

function OverrideButton({ alertId, isRest, onOverridden }: { alertId: string; isRest: boolean; onOverridden: () => Promise<unknown> }) {
  const { pending, submit, message } = useSubmit(async () => {
    await overrideSafety(alertId);
    await onOverridden();
  });
  return (
    <div className="flex flex-col items-start gap-3">
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button variant={isRest ? "biasa" : "teks"} onClick={submit} pendingLabel={pending && "Mengembalikan…"}>Tetap jalankan sesi asli</Button>
    </div>
  );
}

const Emergency = () => (
  <p className="mt-2">Nyeri dada, pingsan, atau sesak yang tidak biasa? Hentikan latihan dan hubungi {Object.entries(EXTERNAL_URLS.emergency).map(([number, href], i) => <Fragment key={number}>{i > 0 && " atau "}<a href={href} className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold underline">{number}</a></Fragment>)}.</p>
);

/** Peringatan dari mesin aturan, tidak pernah dari AI: tandanya, lalu perubahan sesinya (FR-SAF-01/02/07). */
export function SafetyBanner({ alert, onOverridden }: { alert: SafetyAlert; onOverridden: () => Promise<unknown> }) {
  const isRest = alert.level === "oranye";
  return (
    <StatusBanner tone={isRest ? "istirahat" : "perhatian"} title={isRest ? "Istirahat dulu" : "Perhatian"} action={alert.canOverride && <OverrideButton alertId={alert.id} isRest={isRest} onOverridden={onOverridden} />}>
      <p>{signalSentences(alert.signals)}</p>
      {alert.change && <p className="mt-2 font-semibold">{describeSession(alert.change.from)} menjadi {describeSession(alert.change.to)}.</p>}
      {alert.seeDoctor && <p className="mt-2 font-semibold">Sudah lebih dari seminggu. Periksa ke dokter.</p>}
      {alert.overridden && <p className="mt-2">Kamu memilih sesi asli. Berhenti kalau badan terasa makin berat.</p>}
      {alert.overrides >= REPEATED && <p className="mt-2">Dalam dua minggu ini sudah {alert.overrides} kali peringatan diabaikan. Badanmu butuh waktu pulih.</p>}
      {isRest && <Emergency />}
    </StatusBanner>
  );
}
