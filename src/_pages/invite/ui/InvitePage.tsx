import { AuthFrame } from "@/widgets/auth-frame";
import { InviteView } from "./InviteView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

/** Kode undangan ada di alamatnya: jangan terbawa ke situs lain atau mesin pencari. */
export const inviteMetadata = async () => ({ ...(await pageTitle("Undangan")()), referrer: "no-referrer" as const, robots: { index: false } });

export async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const t = await getT();
  return (
    <AuthFrame intro={t("Kamu diundang memakai PACEY, pelatih sepeda yang menjelaskan kenapa.")}>
      <InviteView code={(await params).code} />
    </AuthFrame>
  );
}
