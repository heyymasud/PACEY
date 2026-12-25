import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { isActive } from "../account";
import { getOwnerPool } from "../db";

/** better-auth: email + kata sandi, sesi di PostgreSQL, pendaftaran publik ditutup (FR-ONB-01). */
export const auth = betterAuth({
  database: getOwnerPool(),
  emailAndPassword: { enabled: true, disableSignUp: true },
  // Diperiksa setelah kata sandi benar, jadi status akun tidak bocor ke penebak (BR-ADM-05, AC-ADM-01).
  databaseHooks: { session: { create: { before: async ({ userId }) => { if (!(await isActive(userId))) throw new APIError("FORBIDDEN", { code: "ACCOUNT_INACTIVE", message: "Akun ini tidak aktif." }); } } } },
  session: { modelName: "auth_session", expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 }, // 30 hari, diperpanjang saat dipakai
});
