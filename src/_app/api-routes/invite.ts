import { acceptInvite, acceptSchema, EmailTakenError, InviteClosedError, inviteCodeSchema, isInviteOpen } from "@server/auth/invite";
import { apiError, withErrors } from "./handler";

const closed = () => apiError(409, "INVITE_CLOSED", "Tautan ini tidak berlaku lagi. Minta tautan baru ke orang yang mengundangmu.");
/** /api/invites/:code dan /api/invites/:code/accept */
const readCode = (request: Request) => inviteCodeSchema.safeParse(new URL(request.url).pathname.split("/")[3]).data;

export const inviteGET = withErrors(async (request) => {
  const code = readCode(request);
  return Response.json({ open: code !== undefined && (await isInviteOpen(code)) }, { headers: { "cache-control": "no-store" } });
});

export const inviteAcceptPOST = withErrors(async (request) => {
  const code = readCode(request);
  if (!code) return closed();
  try {
    await acceptInvite(code, acceptSchema.parse(await request.json()));
    return Response.json({ status: "dibuat" }, { status: 201 });
  } catch (error) {
    if (error instanceof InviteClosedError) return closed();
    if (error instanceof EmailTakenError) return apiError(409, "EMAIL_TAKEN", "Email ini sudah punya akun.", { fields: { email: ["Email ini sudah punya akun. Masuk saja."] } });
    throw error;
  }
});
