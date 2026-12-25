import { AuthFrame } from "@/widgets/auth-frame";
import { InviteView } from "./InviteView";

/** Kode undangan ada di alamatnya: jangan terbawa ke situs lain atau mesin pencari. */
export const inviteMetadata = { title: "Undangan — PACEY", referrer: "no-referrer", robots: { index: false } } as const;

export async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  return (
    <AuthFrame intro="Kamu diundang memakai PACEY, pelatih sepeda yang menjelaskan kenapa.">
      <InviteView code={(await params).code} />
    </AuthFrame>
  );
}
