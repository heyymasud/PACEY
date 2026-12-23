import { logger } from "@server/logger";
import { after } from "next/server";

/** Pekerjaan setelah jawaban dikirim: datanya sudah tersimpan, jadi kegagalan di sini hanya dicatat. */
export function runAfterResponse(message: string, work: () => Promise<unknown>): void {
  after(async () => {
    try {
      await work();
    } catch (err) {
      logger.error({ err }, message);
    }
  });
}
