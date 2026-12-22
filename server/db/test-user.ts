// Pembantu uji DB: pengguna sekali pakai (hanya diimpor *.test.ts).
import { randomUUID } from "node:crypto";
import { getOwnerPool, withUser } from "./index";

export async function createTestUser(): Promise<string> {
  const id = `uji-${randomUUID()}`;
  await getOwnerPool().query(
    `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ($1, $1, $1 || '@uji.local', false, now(), now())`,
    [id],
  );
  await withUser(id, (trx) => trx.insertInto("athlete").values({ user_id: id }).execute());
  return id;
}

export async function deleteTestUsers(ids: string[]): Promise<void> {
  await getOwnerPool().query(`delete from "user" where id = any($1)`, [ids]);
}
