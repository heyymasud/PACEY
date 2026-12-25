"use client";

import { type FormEvent, useRef, useState } from "react";
import { DeleteAccount, SignOut } from "@/features/leave-account";
import { disablePush } from "@/features/push-subscribe";
import { ApiError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField, StatusBanner } from "@/shared/ui";
import { saveConsent } from "../api/save-consent";

const CONFLICT = 409;
const CONSENTS = [
  { value: "health", label: "Saya setuju PACEY menyimpan dan mengolah data latihan dan kesehatan saya." },
  { value: "ai", label: "Saya setuju data itu dikirim ke penyedia AI di luar Indonesia untuk menyusun program, ulasan, dan jawaban coach." },
] as const;
type Consent = (typeof CONSENTS)[number]["value"];

export function ConsentForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [agreed, setAgreed] = useState<Consent[]>([]);
  const [isIncomplete, setIsIncomplete] = useState(false);
  const { pending, submit, message } = useSubmit(async () => {
    await saveConsent().catch((error: unknown) => {
      if (error instanceof ApiError && error.status === CONFLICT) window.location.reload(); // kebijakannya berubah saat halaman terbuka
      throw error;
    });
    window.location.replace(ROUTES.home);
  });

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (agreed.length === CONSENTS.length) return submit();
    setIsIncomplete(true);
    formRef.current?.querySelector<HTMLInputElement>("input:not(:checked)")?.focus();
  }

  return (
    <>
      <form ref={formRef} onSubmit={send} noValidate className="flex flex-col gap-4">
        <ChoiceField legend="Persetujuanmu" multiple options={CONSENTS} value={agreed} onChange={setAgreed} error={isIncomplete && agreed.length < CONSENTS.length ? "Centang keduanya untuk lanjut." : undefined} />
        {message && <StatusBanner tone="galat" title="Belum tersimpan">{message}</StatusBanner>}
        <Button type="submit" variant="utama" pendingLabel={pending && "Menyimpan…"}>Setuju dan lanjut</Button>
      </form>
      <div className="flex flex-col items-start gap-4">
        <SignOut beforeLeave={disablePush} />
        <div className="w-full">
          <p className="text-base text-muted">Tidak setuju? Akunmu bisa dihapus.</p>
          <DeleteAccount beforeLeave={disablePush} />
        </div>
      </div>
    </>
  );
}
