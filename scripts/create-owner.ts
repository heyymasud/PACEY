// Membuat akun pemilik (pendaftaran publik ditutup, FR-ONB-01): user better-auth + athlete.role = 'admin'.
// Pakai: npm run create-owner -- <email> <nama>   (kata sandi dibaca dari env OWNER_PASSWORD)
import { auth } from "../server/auth";
import { closeDb, withUser } from "../server/db";
import { logger } from "../server/logger";

export async function createOwner(email: string, name: string, password: string): Promise<string> {
  // 8 = batas minimal bawaan better-auth (minPasswordLength), keputusan pemilik 2026-12-22.
  if (password.length < 8) throw new Error("Kata sandi pemilik minimal 8 karakter");
  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser({ email: email.toLowerCase(), name, emailVerified: true }, { method: "admin" });
  try {
    await ctx.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: await ctx.password.hash(password),
    });
    await withUser(user.id, (trx) => trx.insertInto("athlete").values({ user_id: user.id, role: "admin" }).execute());
  } catch (error) {
    // Dua pool berbeda (app_owner & app_rls), jadi tidak bisa satu transaksi: hapus user agar skrip bisa diulang.
    await ctx.internalAdapter.deleteUser(user.id);
    throw error;
  }
  return user.id;
}

if (process.argv[1]?.endsWith("create-owner.ts")) {
  const [email, name] = process.argv.slice(2);
  const password = process.env.OWNER_PASSWORD ?? "";
  if (!email || !name) {
    logger.error("Pakai: npm run create-owner -- <email> <nama> (OWNER_PASSWORD di env)");
    process.exit(1);
  }
  createOwner(email, name, password)
    .then((id) => logger.info({ id }, "akun pemilik dibuat"))
    .then(() => closeDb())
    .catch((error: unknown) => {
      logger.error({ err: error }, "gagal membuat pemilik");
      process.exit(1);
    });
}
