import { ROUTES } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { InviteFriend } from "./InviteFriend";
import { UserList } from "./UserList";

export const adminMetadata = { title: "Admin — PACEY" };

export function AdminPage() {
  return (
    <>
      <BackLink href={ROUTES.settings}>Pengaturan</BackLink>
      <h1 className={`mt-6 mb-6 ${TITLE_CLASS}`}>Admin</h1>
      <div className="flex flex-col gap-5">
        <InviteFriend />
        <UserList />
        <p className="text-base text-muted">Data latihan, kesehatan, dan obrolan mereka tidak bisa dilihat dari sini.</p>
      </div>
    </>
  );
}
