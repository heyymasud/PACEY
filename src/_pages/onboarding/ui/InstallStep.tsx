import { InstallGuide, PushToggle } from "@/features/push-subscribe";
import { FormActions } from "@/shared/ui";
import type { SubmitState } from "./submit-state";

/** Pasang di layar utama lalu nyalakan notifikasi (FR-ONB-13); keduanya boleh dilewati. */
export function InstallStep({ pending, submit, message }: SubmitState) {
  return (
    <div className="flex flex-col gap-6">
      <InstallGuide />
      <PushToggle variant="biasa" hasGuide />
      <form onSubmit={submit}><FormActions submitLabel="Selesai" pending={pending} message={message} /></form>
    </div>
  );
}
