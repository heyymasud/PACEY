"use client";

import Link from "next/link";
import { LANGUAGE_OPTIONS, useApplyLanguage } from "@/features/choose-language";
import { ROUTES } from "@/shared/config";
import { ChoiceField, FormActions, LINK_CLASS, Panel } from "@/shared/ui";
import type { SubmitState } from "./submit-state";
import { useT } from "@/shared/i18n";

export function WelcomeStep({ pending, submit, message }: SubmitState) {
  const t = useT();
  const applyLanguage = useApplyLanguage();
  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Panel title={t("Yang akan ditanyakan")}>
        <ul className="list-disc space-y-1 pl-5 text-base">
          <li>{t("Alat dan data latihanmu")}</li>
          <li>{t("Tubuh, makanan, dan kesehatanmu")}</li>
          <li>{t("Target dan hari yang bisa dipakai gowes")}</li>
        </ul>
      </Panel>
      <ChoiceField legend={t("Bahasa")} options={LANGUAGE_OPTIONS} value={[t.language]} onChange={([language]) => language && applyLanguage(language)} />
      <FormActions submitLabel={t("Mulai")} pending={pending} message={message} />
      <Link href={ROUTES.privacy} className={`${LINK_CLASS} self-start text-base text-muted`}>{t("Kebijakan privasi")}</Link>
    </form>
  );
}
