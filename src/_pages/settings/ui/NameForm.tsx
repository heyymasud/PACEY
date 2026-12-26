"use client";

import { useState } from "react";
import { refreshAccount, saveName, useAccount } from "@/entities/athlete";
import { useT } from "@/shared/i18n";
import { useSubmit } from "@/shared/lib";
import { FormActions, TextField } from "@/shared/ui";

const MAX_NAME = 60;

/** Nama panggilan untuk sapaan di Hari ini; tidak dikirim ke AI. */
export function NameForm({ onSaved }: { onSaved: () => void }) {
  const t = useT();
  const [name, setName] = useState(useAccount().account?.name ?? "");
  const { formRef, pending, submit, message } = useSubmit(async () => {
    await saveName(name.trim());
    await refreshAccount();
    onSaved();
  });
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <TextField label={t("Nama")} value={name} maxLength={MAX_NAME} autoComplete="name" help={t("Dipakai untuk menyapamu. Boleh kosong.")} onChange={(event) => setName(event.target.value)} />
      <FormActions submitLabel={t("Simpan")} pending={pending} message={message} />
    </form>
  );
}
