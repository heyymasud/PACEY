import { ROUTES } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { InviteFriend } from "./InviteFriend";
import { UserList } from "./UserList";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const adminMetadata = pageTitle("Admin");

export async function AdminPage() {
  const t = await getT();
  return (
    <>
      <BackLink href={ROUTES.settings}>{t("Pengaturan")}</BackLink>
      <h1 className={`mt-6 mb-6 ${TITLE_CLASS}`}>{t("Admin")}</h1>
      <div className="flex flex-col gap-5">
        <InviteFriend />
        <UserList />
        <p className="text-base text-muted">{t("Data latihan, kesehatan, dan obrolan mereka tidak bisa dilihat dari sini.")}</p>
      </div>
    </>
  );
}
