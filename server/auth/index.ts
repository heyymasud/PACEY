import { betterAuth } from "better-auth";
import { getOwnerPool } from "../db";

/** better-auth: email + kata sandi, sesi di PostgreSQL, pendaftaran publik ditutup (FR-ONB-01). */
export const auth = betterAuth({
  database: getOwnerPool(),
  emailAndPassword: { enabled: true, disableSignUp: true },
  session: { modelName: "auth_session" },
});
