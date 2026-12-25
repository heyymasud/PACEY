"use client";

import { InstallGuide, PushToggle } from "@/features/push-subscribe";
import { FormActions } from "@/shared/ui";
import type { SubmitState } from "./submit-state";
import { useT } from "@/shared/i18n";

/** Pasang di layar utama lalu nyalakan notifikasi (FR-ONB-13); keduanya boleh dilewati. */
export function InstallStep({ pending, submit, message }: SubmitState) {
  const t = useT();
  return (
    <div className="flex flex-col gap-6">
      <InstallGuide />
      <PushToggle hasGuide />
      <form onSubmit={submit}><FormActions submitLabel={t("Selesai")} pending={pending} message={message} /></form>
    </div>
  );
}
