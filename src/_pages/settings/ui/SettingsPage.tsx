import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { PageHeader } from "@/shared/ui";
import { type OpenOnLoad, SettingsList } from "./SettingsList";

export const settingsMetadata = pageTitle("Profil");

/** `?buka=`: lihat UPLOAD_PATH, SCHEDULE_PATH, dan BIKES_PATH. */
const OPENERS = new Map<unknown, OpenOnLoad>([["unggah", "upload"], ["jadwal", "schedule"], ["sepeda", "bikes"]]);

/** Profil dan semua pengaturan; dibuka dari foto profil di kepala layar. */
export async function SettingsPage({ searchParams }: { searchParams: Promise<{ buka?: string | string[] }> }) {
  const t = await getT();
  const { buka } = await searchParams;
  return (
    <>
      <PageHeader back={ROUTES.home} title={t("Profil")} />
      <SettingsList openOnLoad={OPENERS.get(buka) ?? null} />
    </>
  );
}
