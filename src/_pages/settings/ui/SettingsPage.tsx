import { SettingsList } from "./SettingsList";

export const settingsMetadata = { title: "Pengaturan — PACEY" };

export function SettingsPage() {
  return (
    <>
      <h1 className="mb-6 font-data text-[min(3rem,13vw)] leading-none font-bold tracking-tight">Pengaturan</h1>
      <SettingsList />
    </>
  );
}
