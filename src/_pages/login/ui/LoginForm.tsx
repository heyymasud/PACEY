"use client";

import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { safeNext } from "@/shared/lib";
import { Button, TextField } from "@/shared/ui";

const MESSAGES = {
  invalid: "Email atau kata sandi salah.",
  tooMany: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
  network: "Tidak bisa terhubung. Periksa koneksi lalu coba lagi.",
  emailEmpty: "Isi email.",
  passwordEmpty: "Isi kata sandi.",
} as const;

type FieldErrors = { email?: string; password?: string };

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"), ROUTES.home);
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      email: email.trim() ? undefined : MESSAGES.emailEmpty,
      password: password ? undefined : MESSAGES.passwordEmpty,
    };
    setFieldErrors(errors);
    setError(null);
    if (errors.email || errors.password) return;

    setPending(true);
    try {
      const { error: authError } = await authClient.signIn.email({ email: email.trim(), password });
      if (!authError) {
        router.replace(next);
        return;
      }
      setPassword("");
      // 400 = format email ditolak server; 401 = kredensial salah.
      const invalid = authError.status === 400 || authError.status === 401;
      setError(authError.status === 429 ? MESSAGES.tooMany : invalid ? MESSAGES.invalid : MESSAGES.network);
    } catch {
      setError(MESSAGES.network);
    }
    setPending(false);
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <TextField
          ref={emailRef}
          label="Email"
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
        <TextField
          label="Kata sandi"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="-mr-2 flex size-11 items-center justify-center text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff aria-hidden size={22} /> : <Eye aria-hidden size={22} />}
            </button>
          }
        />
      </div>

      <div aria-live="assertive">
        {error && (
          <p role="alert" className="flex items-start gap-2 text-base font-medium text-danger">
            <AlertTriangle aria-hidden size={20} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}
      </div>

      <Button type="submit" variant="utama" pendingLabel={pending && "Masuk…"}>Masuk</Button>

      <div>
        <Button variant="teks" onClick={() => setShowHelp((v) => !v)} aria-expanded={showHelp} aria-controls="forgot-help">
          Lupa kata sandi?
        </Button>
        {showHelp && (
          <p id="forgot-help" className="text-base text-muted">
            Hubungi pemilik PACEY untuk mengatur ulang kata sandi.
          </p>
        )}
      </div>
    </form>
  );
}
