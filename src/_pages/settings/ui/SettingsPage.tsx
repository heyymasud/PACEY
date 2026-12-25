import { TITLE_CLASS } from "@/shared/ui";
import { SettingsList } from "./SettingsList";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const settingsMetadata = pageTitle("Pengaturan");

/** `?buka=unggah`: lihat UPLOAD_PATH. */
export async function SettingsPage({ searchParams }: { searchParams: Promise<{ buka?: string | string[] }> }) {
  const t = await getT();
  const { buka } = await searchParams;
  return (
    <>
      <h1 className={`mb-6 ${TITLE_CLASS}`}>{t("Pengaturan")}</h1>
      <SettingsList isUploadOpen={buka === "unggah"} />
    </>
  );
}
