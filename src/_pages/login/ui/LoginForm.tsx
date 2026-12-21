"use client";

import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { safeNext } from "@/shared/lib";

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
  const next = safeNext(useSearchParams().get("next"), ROUTES.today);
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
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="border border-rule bg-field">
        <label className="block px-4 pt-3 pb-2 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ink">
          <span className="block text-xs font-semibold tracking-wider text-muted uppercase">Email</span>
          <input
            ref={emailRef}
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            className="mt-1 h-11 w-full bg-transparent font-data text-2xl font-semibold text-ink outline-none"
          />
          {fieldErrors.email && (
            <span id="email-error" className="block pb-1 text-sm text-danger">{fieldErrors.email}</span>
          )}
        </label>
        <div className="border-t border-rule px-4 pt-3 pb-2 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ink">
          <label htmlFor="password" className="block text-xs font-semibold tracking-wider text-muted uppercase">
            Kata sandi
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={fieldErrors.password ? true : undefined}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
              className="h-11 min-w-0 flex-1 bg-transparent font-data text-2xl font-semibold text-ink outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="-mr-2 flex size-11 items-center justify-center text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff aria-hidden size={22} /> : <Eye aria-hidden size={22} />}
            </button>
          </div>
          {fieldErrors.password && (
            <span id="password-error" className="block pb-1 text-sm text-danger">{fieldErrors.password}</span>
          )}
        </div>
      </div>

      <div aria-live="assertive">
        {error && (
          <p role="alert" className="flex items-start gap-2 text-base font-medium text-danger">
            <AlertTriangle aria-hidden size={20} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="h-14 w-full bg-accent font-data text-2xl font-bold tracking-wide text-on-accent uppercase transition-transform active:translate-y-px disabled:cursor-wait"
      >
        {pending ? "Masuk…" : "Masuk"}
      </button>

      <div>
        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          aria-expanded={showHelp}
          aria-controls="forgot-help"
          className="min-h-11 text-base font-medium text-ink underline underline-offset-4"
        >
          Lupa kata sandi?
        </button>
        {showHelp && (
          <p id="forgot-help" className="text-base text-muted">
            Hubungi pemilik PACEY untuk mengatur ulang kata sandi.
          </p>
        )}
      </div>
    </form>
  );
}
