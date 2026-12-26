"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ApiError, authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { useLoad, useSubmit } from "@/shared/lib";
import { Button, ButtonLink, INLINE_LINK_CLASS, LoadError, PasswordField, StatusBanner, TextField } from "@/shared/ui";
import { acceptInvite, checkInvite } from "../api/invite-api";
import { useT } from "@/shared/i18n";

const CONFLICT = 409;

function AcceptForm({ code, onClosed }: { code: string; onClosed: () => void }) {
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    const credentials = { email: email.trim(), password };
    await acceptInvite(code, credentials).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === CONFLICT && !error.fields.email) onClosed();
      throw error;
    });
    // Akunnya sudah jadi: gagal masuk otomatis berarti masuk sendiri, bukan mengulang formulir ini.
    const isSignedIn = await authClient.signIn.email(credentials).then(({ error }) => !error, () => false);
    window.location.replace(isSignedIn ? ROUTES.home : ROUTES.login);
  });
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <TextField label={t("Email")} type="email" name="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} error={fieldError("email")} />
        <PasswordField autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} help={t("Minimal 8 huruf atau angka.")} error={fieldError("password")} />
      </div>
      {message && <StatusBanner tone="galat" title={t("Akun belum dibuat")}>{message}</StatusBanner>}
      <Button type="submit" variant="utama" pendingLabel={pending && t("Membuat akun…")}>{t("Buat akun")}</Button>
      <p className="text-base">{t("Sudah punya akun?")}{" "}<Link href={ROUTES.login} className={`${INLINE_LINK_CLASS} font-medium`}>{t("Masuk")}</Link></p>
    </form>
  );
}

/** Menerima undangan (FR-ADM-01, UF-11). */
export function InviteView({ code }: { code: string }) {
  const t = useT();
  const { data, error, retry } = useLoad(useCallback(() => checkInvite(code), [code]));
  const [isClosed, setIsClosed] = useState(false);
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <div role="status" aria-label={t("Memeriksa tautan")} className="h-64 well rounded-card" />;
  if (isClosed || !data.open) {
    return (
      <div role="alert" className="flex flex-col items-start gap-4">
        <h2 className="type-heading">{t("Tautan ini tidak berlaku lagi")}</h2>
        <p className="text-base">{t("Minta tautan baru ke orang yang mengundangmu.")}</p>
        <ButtonLink href={ROUTES.login}>{t("Masuk")}</ButtonLink>
      </div>
    );
  }
  return <AcceptForm code={code} onClosed={() => setIsClosed(true)} />;
}
