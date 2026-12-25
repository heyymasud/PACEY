"use client";

import { AlertTriangle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { safeNext } from "@/shared/lib";
import { Button, PasswordField, StatusBanner, TextField } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const MESSAGES = {
  invalid: "Email atau kata sandi salah.",
  inactive: "Akun ini tidak aktif. Hubungi orang yang mengundangmu.",
  tooMany: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
  network: "Tidak bisa terhubung. Periksa koneksi lalu coba lagi.",
  emailEmpty: "Isi email.",
  passwordEmpty: "Isi kata sandi.",
} as const;

type FieldErrors = { email?: string; password?: string };

export function LoginForm() {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"), ROUTES.home);
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    // Fokus otomatis hanya di perangkat berpenunjuk presisi (desktop); di HP tidak membuka keyboard.
    if (window.matchMedia("(pointer: fine)").matches) emailRef.current?.focus();
  }, []);

  // Setelah galatnya tergambar, supaya pembaca layar membacanya bersama field.
  useEffect(() => { formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(); }, [fieldErrors]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: FieldErrors = {
      email: email.trim() ? undefined : t(MESSAGES.emailEmpty),
      password: password ? undefined : t(MESSAGES.passwordEmpty),
    };
    setFieldErrors(errors);
    setError(null);
    if (errors.email || errors.password) return;

    setPending(true);
    try {
      const { error: authError } = await authClient.signIn.email({ email: email.trim(), password });
      if (!authError) {
        router.replace(next);
        router.refresh(); // bahasa di akun bisa berbeda dari bahasa layar ini
        return;
      }
      setPassword("");
      // 400 = format email ditolak server; 401 = kredensial salah.
      const invalid = authError.status === 400 || authError.status === 401;
      const isInactive = authError.code === "ACCOUNT_INACTIVE";
      setError(authError.status === 429 ? t(MESSAGES.tooMany) : isInactive ? t(MESSAGES.inactive) : invalid ? t(MESSAGES.invalid) : t(MESSAGES.network));
    } catch {
      setError(t(MESSAGES.network));
    }
    setPending(false);
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {params.get("akun") === "dihapus" && <StatusBanner tone="info" title={t("Akunmu dihapus")}>{t("Datamu selesai dihapus paling lama 30 hari.")}</StatusBanner>}
      <div>
        <TextField
          ref={emailRef}
          label={t("Email")}
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <PasswordField autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} />
      </div>

      <div aria-live="assertive">
        {error && (
          <p role="alert" className="flex items-start gap-2 text-base font-medium text-danger">
            <AlertTriangle aria-hidden size={20} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}
      </div>

      <Button type="submit" variant="utama" pendingLabel={pending && t("Masuk…")}>{t("Masuk")}</Button>

      <div>
        <Button variant="teks" onClick={() => setShowHelp((v) => !v)} aria-expanded={showHelp} aria-controls="forgot-help">
          {t("Lupa kata sandi?")}
        </Button>
        {showHelp && (
          <p id="forgot-help" className="text-base text-muted">
            {t("Hubungi pemilik PACEY untuk mengatur ulang kata sandi.")}
          </p>
        )}
      </div>
    </form>
  );
}
