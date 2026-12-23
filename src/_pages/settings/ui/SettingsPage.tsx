import { TITLE_CLASS } from "@/shared/ui";
import { SettingsList } from "./SettingsList";

export const settingsMetadata = { title: "Pengaturan — PACEY" };

export function SettingsPage() {
  return (
    <>
      <h1 className={`mb-6 ${TITLE_CLASS}`}>Pengaturan</h1>
      <SettingsList />
    </>
  );
}
