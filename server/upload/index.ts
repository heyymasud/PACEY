// Unggah file ride: diteruskan ke intervals.icu lalu masuk alur sinkronisasi biasa (FR-DAT-07, UF-15; arsitektur § 8.1). Isi filenya tidak disimpan.
import { t } from "../i18n";
import { createHash } from "node:crypto";
import { withUser } from "../db";
import { withConnection } from "../intervals/connection";
import { IntervalsAuthError, IntervalsHttpError, NotConnectedError } from "../intervals/errors";
import { canUpload } from "../intervals/oauth";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const FIT_MARK = { at: 8, text: ".FIT" };
/** `<gpx` bisa didahului deklarasi XML dan komentar. */
const GPX_HEAD_BYTES = 4096;

/** Pesan siap tampil di bawah kolom file. */
export class UploadFileError extends Error {}
export class UploadNotAllowedError extends Error {}

/** Dari isinya, bukan dari nama filenya. */
function readFormat(bytes: Buffer): "fit" | "gpx" | null {
  if (bytes.toString("latin1", FIT_MARK.at, FIT_MARK.at + FIT_MARK.text.length) === FIT_MARK.text) return "fit";
  return /<gpx[\s>]/i.test(bytes.toString("utf8", 0, GPX_HEAD_BYTES)) ? "gpx" : null;
}

const isRejected = (error: unknown) => error instanceof IntervalsHttpError && (error.status === 400 || error.status === 422);

export async function uploadRide(userId: string, bytes: Buffer): Promise<{ duplicate: boolean }> {
  if (bytes.length === 0) throw new UploadFileError(t("File ini kosong. Pilih file lain."));
  if (bytes.length > MAX_UPLOAD_BYTES) throw new UploadFileError(t("File ini lebih dari 25 MB. Pilih file satu ride saja."));
  const format = readFormat(bytes);
  if (!format) throw new UploadFileError(t("File ini bukan FIT atau GPX. Ekspor lagi dari aplikasi jam atau bike computer-mu."));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const { known, connection } = await withUser(userId, async (trx) => ({
    known: await trx.selectFrom("upload").select("sha256").where("sha256", "=", sha256).executeTakeFirst(),
    connection: await trx.selectFrom("connection").select(["status", "method", "scopes"]).executeTakeFirst(),
  }));
  if (known) return { duplicate: true };
  if (connection?.status !== "terhubung") throw new NotConnectedError();
  if (!canUpload(connection)) throw new UploadNotAllowedError();
  // Nama file asli bisa memuat nama orang atau tempat, jadi tidak ikut dikirim.
  const intervalsId = await withConnection(userId, { priority: true }, ({ client }) => client.uploadActivity(new Blob([new Uint8Array(bytes)]), `ride.${format}`).catch((error: unknown) => {
    // 403 di sini = izin unggahnya tidak ada, bukan token dicabut: koneksi tidak diputus.
    if (error instanceof IntervalsAuthError && error.status === 403) throw new UploadNotAllowedError();
    if (isRejected(error)) throw new UploadFileError(t("intervals.icu tidak bisa membaca file ini. Coba ekspor ulang, lalu unggah lagi."));
    throw error;
  }));
  // Dicatat setelah terkirim: yang gagal boleh dicoba lagi. Dua kiriman bersamaan disaring intervals.icu.
  await withUser(userId, (trx) => trx.insertInto("upload").values({ user_id: userId, sha256, intervals_id: intervalsId }).onConflict((oc) => oc.doNothing()).execute());
  return { duplicate: false };
}
