import { MAX_UPLOAD_BYTES, uploadRide } from "@server/upload";
import { apiError, withSession } from "./handler";

/** Pembungkus multipart di sekitar filenya. */
const FORM_OVERHEAD_BYTES = 64 * 1024;

const rejectFile = (status: number, message: string) => apiError(status, "VALIDATION", "Data tidak valid.", { fields: { file: [message] } });

/** Isi kolom `file`, atau jawaban galatnya. */
export async function readUploadedFile(request: Request, { missing, tooLarge }: { missing: string; tooLarge: string }): Promise<Buffer | Response> {
  // Ukuran dicek sebelum badannya dibaca ke memori; tanpa content-length ditolak.
  const length = Number(request.headers.get("content-length") ?? Number.NaN);
  if (!(length <= MAX_UPLOAD_BYTES + FORM_OVERHEAD_BYTES)) return rejectFile(413, tooLarge);
  const file = await request.formData().then((form) => form.get("file")).catch(() => null);
  return file instanceof File ? Buffer.from(await file.arrayBuffer()) : rejectFile(400, missing);
}

export const uploadsPOST = withSession(async (userId, request) => {
  const file = await readUploadedFile(request, { missing: "Pilih file FIT atau GPX dulu.", tooLarge: "File ini lebih dari 25 MB. Pilih file satu ride saja." });
  return file instanceof Response ? file : Response.json(await uploadRide(userId, file));
});
