import { SessionNotFoundError } from "@server/session/errors";

/** Id bigint dari /api/<sumber>/<id>[/aksi]; bentuk lain = tidak ada, bukan galat database. */
export function pathId(request: Request): string {
  const id = new URL(request.url).pathname.split("/")[3] ?? "";
  if (!/^\d{1,18}$/.test(id)) throw new SessionNotFoundError();
  return id;
}
