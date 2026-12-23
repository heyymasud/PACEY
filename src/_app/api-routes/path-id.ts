import { SessionNotFoundError } from "@server/session/errors";

/** Id bigint dari /api/<sumber>/<id>[/aksi], atau dari `segment` lain; bentuk lain = tidak ada, bukan galat database. */
export function pathId(request: Request, segment = 3): string {
  const id = new URL(request.url).pathname.split("/")[segment] ?? "";
  if (!/^\d{1,18}$/.test(id)) throw new SessionNotFoundError();
  return id;
}
