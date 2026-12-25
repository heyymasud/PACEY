"use client";

import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { TextField } from "./TextField";
import { useT } from "../i18n";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "label" | "type" | "trailing">;

/** Kata sandi dengan tombol tampilkan. */
export function PasswordField(props: PasswordFieldProps) {
  const t = useT();
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  return (
    <TextField
      label={t("Kata sandi")}
      type={isShown ? "text" : "password"}
      name="password"
      trailing={
        <button type="button" onClick={() => setIsShown((shown) => !shown)} aria-pressed={isShown} aria-label={isShown ? t("Sembunyikan kata sandi") : t("Tampilkan kata sandi")} className="-mr-2 flex size-11 items-center justify-center text-muted hover:text-ink">
          <Icon aria-hidden size={22} />
        </button>
      }
      {...props}
    />
  );
}
