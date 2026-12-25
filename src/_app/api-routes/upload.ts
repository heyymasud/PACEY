import { MAX_UPLOAD_BYTES, uploadRide } from "@server/upload";
import { apiError, withSession } from "./handler";

/** Pembungkus multipart di sekitar filenya. */
const FORM_OVERHEAD_BYTES = 64 * 1024;

export const uploadsPOST = withSession(async (userId, request) => {
  // Ukuran dicek sebelum badannya dibaca ke memori; tanpa content-length ditolak.
  const length = Number(request.headers.get("content-length") ?? Number.NaN);
  if (!(length <= MAX_UPLOAD_BYTES + FORM_OVERHEAD_BYTES)) return apiError(413, "VALIDATION", "Data tidak valid.", { fields: { file: ["File ini lebih dari 25 MB. Pilih file satu ride saja."] } });
  const file = await request.formData().then((form) => form.get("file")).catch(() => null);
  if (!(file instanceof File)) return apiError(400, "VALIDATION", "Data tidak valid.", { fields: { file: ["Pilih file FIT atau GPX dulu."] } });
  return Response.json(await uploadRide(userId, Buffer.from(await file.arrayBuffer())));
});
