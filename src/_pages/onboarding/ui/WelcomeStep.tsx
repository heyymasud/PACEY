import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { ChoiceField, FormActions, LINK_CLASS, Panel } from "@/shared/ui";
import type { SubmitState } from "./submit-state";

export function WelcomeStep({ pending, submit, message }: SubmitState) {
  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Panel title="Yang akan ditanyakan">
        <ul className="list-disc space-y-1 pl-5 text-lg">
          <li>Alat dan data latihanmu</li>
          <li>Tubuh, makanan, dan kesehatanmu</li>
          <li>Target dan hari yang bisa dipakai gowes</li>
        </ul>
      </Panel>
      <ChoiceField legend="Bahasa" options={[{ value: "id", label: "Indonesia" }, { value: "en", label: "English", help: "Menyusul", disabled: true }]} value={["id"]} onChange={() => undefined} />
      <FormActions submitLabel="Mulai" pending={pending} message={message} />
      <Link href={ROUTES.privacy} className={`${LINK_CLASS} self-start text-base text-muted`}>Kebijakan privasi</Link>
    </form>
  );
}
