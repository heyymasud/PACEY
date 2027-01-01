import { ROUTES } from "@/shared/config";
import { Columns, PageHeader } from "@/shared/ui";
import { InviteFriend } from "./InviteFriend";
import { UserList } from "./UserList";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const adminMetadata = pageTitle("Admin");

export async function AdminPage() {
  const t = await getT();
  return (
    <>
      <PageHeader back={ROUTES.settings} title={t("Admin")} />
      <div data-wide>
        <Columns
          start={<InviteFriend />}
          end={<div className="flex flex-col gap-3"><UserList /><p className="text-sm text-muted">{t("Data latihan, kesehatan, dan obrolan mereka tidak bisa dilihat dari sini.")}</p></div>}
        />
      </div>
    </>
  );
}
